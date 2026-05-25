import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractUrls, analyzeLink, mergeWithVirusTotalResult } from "@/lib/analyzer";
import type { LinkResult } from "@/lib/types";
import { isRateLimited } from "@/lib/rate-limiter";
import { getVirusTotalAnalysis, isVirusTotalAvailable } from "@/lib/virustotal";

const textSchema = z.object({
  text: z.string().min(1).max(50000),
});

async function parallelVtEnrich(
  analysis: LinkResult[],
  maxChecks: number
): Promise<LinkResult[]> {
  const hasVt = isVirusTotalAvailable();
  if (!hasVt || analysis.length === 0) return analysis;

  const candidates = analysis.filter(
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
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const result = textSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input text." }, { status: 400 });
    }

    const urls = extractUrls(result.data.text);
    const analysis = urls.map((url) => analyzeLink(url));

    if (isVirusTotalAvailable() && urls.length > 0) {
      const finalResults = await parallelVtEnrich(analysis, 5);

      return NextResponse.json({
        links: finalResults,
        totalFound: analysis.length,
        usedVirusTotal: true,
      });
    }

    return NextResponse.json({
      links: analysis,
      totalFound: analysis.length,
      usedVirusTotal: false,
    });
  } catch (error) {
    console.error("[text-scan]", error);
    return NextResponse.json(
      { error: "Server error occurred during scanning." },
      { status: 500 }
    );
  }
}
