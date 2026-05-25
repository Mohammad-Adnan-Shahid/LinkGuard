import { NextRequest, NextResponse } from "next/server";
import { decodeSession, SESSION_COOKIE } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const session = await decodeSession(token);

  if (!session) {
    return NextResponse.json(
      { error: "Session expired or invalid." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    username: session.username,
    expiresAt: session.expiresAt,
  });
}
