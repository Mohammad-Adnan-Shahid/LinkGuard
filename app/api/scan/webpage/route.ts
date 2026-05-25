import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as cheerio from "cheerio";
import axios, { AxiosResponse } from "axios";
import {
  analyzeLink,
  mergeWithVirusTotalResult,
} from "@/lib/analyzer";
import type { LinkResult } from "@/lib/types";
import { isRateLimited } from "@/lib/rate-limiter";
import {
  getVirusTotalAnalysis,
  isVirusTotalAvailable,
} from "@/lib/virustotal";

const webpageSchema = z.object({
  url: z.string().url(),
});

const SSL_ERROR_CODES = [
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT",
];

async function parallelVtEnrich(
  analysis: LinkResult[],
  maxChecks: number
): Promise<LinkResult[]> {
  const hasVt = isVirusTotalAvailable();
  if (!hasVt || analysis.length === 0) return analysis;

  const sorted = [...analysis].sort((a, b) => b.riskScore - a.riskScore);

  const candidates = sorted.filter(
    (a) => !(a.status === "safe" && a.riskScore < 10)
  ).slice(0, maxChecks);

  const concurrency = 2;
  const enriched = new Map<string, LinkResult>();

  for (let i = 0; i < candidates.length; i += concurrency) {
    const batch = candidates.slice(i, i + concurrency);
    const results = await Promise.allSettled(
      batch.map(async (h) => {
        const vt = await getVirusTotalAnalysis(h.url);
        return mergeWithVirusTotalResult(h, vt);
      })
    );
    batch.forEach((h, j) => {
      enriched.set(h.url, results[j].status === "fulfilled" ? results[j].value : h);
    });
  }

  return analysis.map((a) => enriched.get(a.url) ?? a);
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const result = webpageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid webpage URL." },
        { status: 400 }
      );
    }

    const targetUrl = result.data.url;

    async function fetchWithResilience(url: string) {
      try {
        const response = await axios.get(url, {
          timeout: 15000,
          validateStatus: () => true,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
            "Accept":
              "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
          },
          maxRedirects: 5,
        });
        return response;
      } catch (err: any) {
        if (err.code === "ECONNABORTED") {
          const abortErr = new Error(
            "Request timed out (website is too slow)."
          );
          abortErr.name = "AbortError";
          throw abortErr;
        }
        if (SSL_ERROR_CODES.includes(err.code)) {
          const sslErr = new Error(
            "SSL certificate is invalid or expired. This may indicate a phishing site."
          );
          sslErr.name = "SSLError";
          throw sslErr;
        }
        throw err;
      }
    }

    try {
      let response: AxiosResponse;
      try {
        response = await fetchWithResilience(targetUrl);
      } catch (err: any) {
        if (targetUrl.startsWith("http://")) {
          const httpsUrl = targetUrl.replace("http://", "https://");
          response = await fetchWithResilience(httpsUrl);
        } else if (targetUrl.startsWith("https://")) {
          if (!targetUrl.includes("www.")) {
            const wwwUrl = targetUrl.replace("https://", "https://www.");
            response = await fetchWithResilience(wwwUrl);
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      const html = response.data;

      if (!html || response.status >= 400) {
        const fallbackAnalysis = [analyzeLink(targetUrl)];
        return NextResponse.json({
          links: fallbackAnalysis,
          pageTitle: "Could not fetch page",
          totalFound: 1,
          status: response.status,
          usedVirusTotal: false,
        });
      }

      const $ = cheerio.load(html);
      const pageTitle = $("title").text().trim() || "Unknown Page";

      const linksSet = new Set<string>();

      $("a").each((_, el) => {
        const href = $(el).attr("href");
        if (href) {
          if (href.startsWith("http") || href.startsWith("//")) {
            linksSet.add(
              href.startsWith("//") ? `https:${href}` : href
            );
          } else if (
            href.startsWith("/") ||
            (!href.startsWith("#") && !href.startsWith("javascript:"))
          ) {
            try {
              linksSet.add(new URL(href, targetUrl).href);
            } catch {}
          }
        }
      });

      const urlRegex =
        /(?:https?:\/\/|www\.)[a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]+/gi;
      const matches = html.match(urlRegex);
      if (matches) {
        matches.forEach((match: string) => {
          const url = match.toLowerCase().startsWith("www.") ? `https://${match}` : match;
          if (
            !url.endsWith(".js") &&
            !url.endsWith(".css") &&
            !url.endsWith(".png") &&
            !url.endsWith(".jpg") &&
            !url.endsWith(".jpeg") &&
            !url.endsWith(".gif") &&
            !url.endsWith(".svg") &&
            !url.endsWith(".ico") &&
            !url.endsWith(".woff") &&
            !url.endsWith(".woff2") &&
            !url.endsWith(".ttf")
          ) {
            linksSet.add(url);
          }
        });
      }

      const uniqueLinks = Array.from(linksSet)
        .filter((l) => l.startsWith("http") && l !== targetUrl)
        .slice(0, 100);

      const allUrlsToAnalyze = [targetUrl, ...uniqueLinks];
      const analysis = allUrlsToAnalyze.map((url) => analyzeLink(url));

      if (isVirusTotalAvailable() && analysis.length > 0) {
        const finalResults = await parallelVtEnrich(analysis, 4);

        return NextResponse.json({
          links: finalResults,
          pageTitle,
          totalFound: analysis.length,
          status: response.status,
          usedVirusTotal: true,
        });
      }

      return NextResponse.json({
        links: analysis,
        pageTitle,
        totalFound: analysis.length,
        status: response.status,
        usedVirusTotal: false,
      });
    } catch (fetchError: any) {
      console.error("Fetch error for URL:", targetUrl, fetchError.message);

      const fallbackAnalysis = [analyzeLink(targetUrl)];
      return NextResponse.json({
        links: fallbackAnalysis,
        pageTitle: "Could not fetch page",
        totalFound: 1,
        status: 0,
        usedVirusTotal: false,
      });
    }
  } catch (error: any) {
    console.error("Webpage scan logic error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing the scan." },
      { status: 500 }
    );
  }
}
