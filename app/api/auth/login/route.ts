import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { caesarDecrypt, SHIFT_KEY } from "@/lib/caesar";
import { encodeSession, SESSION_COOKIE, SESSION_DURATION_MS } from "@/lib/auth";
import { isRateLimited } from "@/lib/rate-limiter";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

interface StoredUser {
  id: string;
  username: string;
  password: string;
  createdAt: string;
  lastLogin: string;
}

async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_PATH, "utf-8");
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [];
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), "utf-8");
}

const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  // Rate limit: max 5 login attempts per IP per minute
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (isRateLimited(`login:${ip}`, 5)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 400 });
    }

    const { username, password } = parsed.data;
    const users = await readUsers();

    // Find user by decrypting stored values
    const matchIndex = users.findIndex(
      (u) =>
        caesarDecrypt(u.username, SHIFT_KEY) === username &&
        caesarDecrypt(u.password, SHIFT_KEY) === password
    );

    if (matchIndex === -1) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const user = users[matchIndex];

    // Update lastLogin
    users[matchIndex] = { ...user, lastLogin: new Date().toISOString() };
    await writeUsers(users);

    // Create session token
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    const token = encodeSession({ userId: user.id, username, expiresAt });

    const response = NextResponse.json({ success: true, username });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_DURATION_MS / 1000, // seconds
    });

    return response;
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
