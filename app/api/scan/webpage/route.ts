
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as cheerio from "cheerio";
import axios from "axios";
import https from "https";
import { analyzeLink } from "@/lib/analyzer";
import { isRateLimited } from "@/lib/rate-limiter";

const webpageSchema = z.object({
  url: z.string().url(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = webpageSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: "Invalid webpage URL." }, { status: 400 });
    }

    let targetUrl = result.data.url;
    
    // Helper for fetching using native fetch for better compatibility
    async function fetchWithResilience(url: string) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      try {
        const response = await fetch(url, { 
          method: 'GET',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: controller.signal,
          redirect: 'follow',
          cache: 'no-store',
        });
        clearTimeout(timeoutId);
        return response;
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    }

    try {
      let response: Response;
      try {
        response = await fetchWithResilience(targetUrl);
      } catch (err: any) {
        // Fallback for protocol issues
        if (targetUrl.startsWith('http://')) {
          const httpsUrl = targetUrl.replace('http://', 'https://');
          response = await fetchWithResilience(httpsUrl);
        } else if (targetUrl.startsWith('https://')) {
          // Sometimes www is required or helps
          if (!targetUrl.includes('www.')) {
            const wwwUrl = targetUrl.replace('https://', 'https://www.');
            response = await fetchWithResilience(wwwUrl);
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      const html = await response.text();
      
      if (!html || response.status >= 400) {
        throw new Error(`Website returned status ${response.status}`);
      }

      const $ = cheerio.load(html);
      const pageTitle = $("title").text().trim() || "Unknown Page";
      
      const linksSet = new Set<string>();
      
      // 1. Standard anchor links
      $("a").each((_, el) => {
        const href = $(el).attr("href");
        if (href) {
          if (href.startsWith("http") || href.startsWith("//")) {
            linksSet.add(href.startsWith("//") ? `https:${href}` : href);
          } else if (href.startsWith("/") || (!href.startsWith("#") && !href.startsWith("javascript:"))) {
            try {
              linksSet.add(new URL(href, targetUrl).href);
            } catch {}
          }
        }
      });

      // 2. Heuristic extraction (Regex) - finds links in scripts, meta, or text
      // This is crucial for SPA/Client-rendered sites
      const urlRegex = /(?:https?:\/\/|www\.)[a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]+/g;
      const matches = html.match(urlRegex);
      if (matches) {
        matches.forEach(match => {
          const url = match.startsWith('www.') ? `https://${match}` : match;
          // Filter out common false positives like fonts, scripts if they are from the same domain
          if (!url.endsWith('.js') && !url.endsWith('.css') && !url.endsWith('.png') && !url.endsWith('.jpg')) {
             linksSet.add(url);
          }
        });
      }

      const uniqueLinks = Array.from(linksSet).filter(l => l.startsWith('http') && l !== targetUrl);
      
      // Analyze all links PLUS the target URL itself
      const allUrlsToAnalyze = [targetUrl, ...uniqueLinks];
      const analysis = allUrlsToAnalyze.map(url => analyzeLink(url));

      return NextResponse.json({
        links: analysis,
        pageTitle,
        totalFound: analysis.length,
        status: response.status
      });

    } catch (fetchError: any) {
      console.error("Fetch error for URL:", targetUrl, fetchError.message);
      let errorMsg = fetchError.message;
      if (fetchError.name === 'AbortError') errorMsg = "Request timed out (website is too slow).";
      
      return NextResponse.json({ 
        error: `Could not reach the website: ${errorMsg}` 
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error("Webpage scan logic error:", error);
    return NextResponse.json({ error: "An unexpected error occurred while processing the scan." }, { status: 500 });
  }
}
