
import { NextRequest, NextResponse } from "next/server";
import { extractUrls, analyzeLink } from "@/lib/analyzer";
import { isRateLimited } from "@/lib/rate-limiter";

const MAX_SIZE = (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "File too large (max 10MB)." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (
      file.name.endsWith(".docx") ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (file.name.endsWith(".pdf") || file.type === "application/pdf") {
      const { PDFParse, VerbosityLevel } = await import("pdf-parse");
      const parser = new PDFParse({ data: buffer, verbosity: VerbosityLevel.ERRORS });
      const pdfTextResult = await parser.getText();
      text = pdfTextResult.text;
      await parser.destroy();
    } else {
      return NextResponse.json({ error: "Unsupported file type. Use PDF or DOCX." }, { status: 400 });
    }

    const urls = extractUrls(text);
    const analysis = urls.map((url) => analyzeLink(url));

    return NextResponse.json({
      links: analysis,
      fileName: file.name,
      totalFound: analysis.length,
    });
  } catch (error) {
    console.error("Document scan error:", error);
    return NextResponse.json(
      { error: "Internal server error during document processing." },
      { status: 500 }
    );
  }
}
