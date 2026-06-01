import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "lg_session";
export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
export const BCRYPT_ROUNDS = 12;

const LEGACY_CAESAR_SHIFT = 7;

export interface SessionPayload {
  userId: string;
  username: string;
  expiresAt: number;
  iat: number;
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) {
    return new TextEncoder().encode(secret);
  }
  console.warn(
    "[auth] JWT_SECRET not set or too short. Using fallback. Sessions invalidated on restart."
  );
  return new TextEncoder().encode("linkguard-fallback-2026-secret-key-32chars!!!");
}

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainText: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plainText, hashed);
}

export function caesarDecryptLegacy(text: string, shift: number = LEGACY_CAESAR_SHIFT): string {
  return text
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 - shift + 2600) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 - shift + 2600) % 26) + 97);
      }
      return char;
    })
    .join("");
}

export function isLegacyPasswordHash(pwd: string): boolean {
  return !pwd.startsWith("$2a$") && !pwd.startsWith("$2b$") && !pwd.startsWith("$2y$");
}

export async function encodeSession(payload: {
  userId: string;
  username: string;
  expiresAt?: number;
}): Promise<string> {
  const expiresAt = payload.expiresAt ?? Date.now() + SESSION_DURATION_MS;
  const secret = getJwtSecret();

  return new SignJWT({
    userId: payload.userId,
    username: payload.username,
    expiresAt,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt / 1000))
    .sign(secret);
}

export async function decodeSession(token: string): Promise<SessionPayload | null> {
  try {
    const secret = getJwtSecret();
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.userId !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.expiresAt !== "number"
    ) {
      return null;
    }

    if (Date.now() > payload.expiresAt) {
      return null;
    }

    return {
      userId: payload.userId,
      username: payload.username,
      expiresAt: payload.expiresAt,
      iat: typeof payload.iat === "number" ? payload.iat : Date.now(),
    };
  } catch {
    return null;
  }
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
    secure: isProduction(),
  };
}
