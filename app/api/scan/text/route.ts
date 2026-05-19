
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { extractUrls, analyzeLink } from "@/lib/analyzer";
import { isRateLimited } from "@/lib/rate-limiter";

const textSchema = z.object({
  text: z.string().min(1).max(50000),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const result = textSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: "Invalid input text." }, { status: 400 });
    }

    const urls = extractUrls(result.data.text);
    const analysis = urls.map(url => analyzeLink(url));

    return NextResponse.json({
      links: analysis,
      totalFound: analysis.length
    });

  } catch (error) {
    return NextResponse.json({ error: "Server error occurred during scanning." }, { status: 500 });
  }
}
