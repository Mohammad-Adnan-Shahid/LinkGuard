/**
 * Session management utilities.
 * Sessions are base64-encoded JSON payloads stored in an httpOnly cookie.
 */

export const SESSION_COOKIE = "lg_session";
export const SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour

export interface SessionPayload {
  userId: string;
  username: string;
  expiresAt: number;
}

/** Encode a session payload to a base64 cookie value. */
export function encodeSession(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

/** Decode and validate a session cookie value. Returns null if invalid/expired. */
export function decodeSession(token: string): SessionPayload | null {
  try {
    const json = Buffer.from(token, "base64").toString("utf-8");
    const payload = JSON.parse(json) as SessionPayload;

    if (
      typeof payload.userId !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.expiresAt !== "number"
    ) {
      return null;
    }

    if (Date.now() > payload.expiresAt) {
      return null; // expired
    }

    return payload;
  } catch {
    return null;
  }
}
