import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import {
  encodeSession,
  verifyPassword,
  hashPassword,
  caesarDecryptLegacy,
  isLegacyPasswordHash,
  SESSION_COOKIE,
  getCookieOptions,
} from "@/lib/auth";
import { isRateLimited } from "@/lib/rate-limiter";

const DATA_DIR = path.join(process.cwd(), process.env.DATA_DIR || "data");
const USERS_PATH = path.join(DATA_DIR, "users.json");

interface StoredUser {
  id: string;
  username: string;
  password: string;
  createdAt: string;
  lastLogin: string;
  isLegacy?: boolean;
}

async function ensureDataDir(): Promise<void> {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function readUsers(): Promise<StoredUser[]> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(USERS_PATH, "utf-8");
    return JSON.parse(raw) as StoredUser[];
  } catch {
    return [];
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), "utf-8");
}

const loginSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(128),
});

function findUserMatch(
  users: StoredUser[],
  username: string,
  password: string
): { index: number; user: StoredUser; needsMigration: boolean } | null {
  for (let i = 0; i < users.length; i++) {
    const u = users[i];

    if (u.username.toLowerCase() === username.toLowerCase()) {
      if (!isLegacyPasswordHash(u.password)) {
        return { index: i, user: u, needsMigration: false };
      }
    }

    const decryptedUsername = caesarDecryptLegacy(u.username);
    if (decryptedUsername.toLowerCase() === username.toLowerCase()) {
      const decryptedPassword = caesarDecryptLegacy(u.password);
      if (decryptedPassword === password) {
        return { index: i, user: u, needsMigration: true };
      }
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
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

    const match = findUserMatch(users, username, password);

    if (!match) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const { index, needsMigration } = match;
    let user = match.user;
    let passwordValid = false;

    if (!needsMigration) {
      passwordValid = await verifyPassword(password, user.password);
      if (!passwordValid) {
        return NextResponse.json(
          { error: "Invalid username or password." },
          { status: 401 }
        );
      }
    }

    if (needsMigration) {
      const hashedPassword = await hashPassword(password);
      users[index] = {
        ...user,
        username,
        password: hashedPassword,
        lastLogin: new Date().toISOString(),
        isLegacy: undefined,
      };
      user = users[index];
    } else {
      users[index] = { ...user, lastLogin: new Date().toISOString() };
    }

    await writeUsers(users);

    const token = await encodeSession({
      userId: user.id,
      username,
    });

    const response = NextResponse.json({ success: true, username });
    response.cookies.set(SESSION_COOKIE, token, getCookieOptions());

    return response;
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
