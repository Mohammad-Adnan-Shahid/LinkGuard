import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { hashPassword } from "@/lib/auth";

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

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(32),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid input.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { password } = parsed.data;
    const username = parsed.data.username.trim();

    const users = await readUsers();

    const duplicate = users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json({ error: "Username already taken." }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: uuidv4(),
      username,
      password: hashedPassword,
      createdAt: now,
      lastLogin: now,
    };

    users.push(newUser);
    await writeUsers(users);

    return NextResponse.json(
      { success: true, message: "Account created successfully." },
      { status: 201 }
    );
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
