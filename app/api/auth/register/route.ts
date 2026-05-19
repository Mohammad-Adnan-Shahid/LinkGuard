import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { caesarEncrypt, caesarDecrypt, SHIFT_KEY } from "@/lib/caesar";

const USERS_PATH = path.join(process.cwd(), "data", "users.json");

interface StoredUser {
  id: string;
  username: string; // caesar-encrypted
  password: string; // caesar-encrypted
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

    // Read existing users
    const users = await readUsers();

    // Check for duplicate username (decrypt each to compare)
    const duplicate = users.some(
      (u) => caesarDecrypt(u.username, SHIFT_KEY).toLowerCase() === username.toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json({ error: "Username already taken." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: uuidv4(),
      username: caesarEncrypt(username, SHIFT_KEY),
      password: caesarEncrypt(password, SHIFT_KEY),
      createdAt: now,
      lastLogin: now,
    };

    users.push(newUser);
    await writeUsers(users);

    return NextResponse.json({ success: true, message: "Account created successfully." }, { status: 201 });
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
