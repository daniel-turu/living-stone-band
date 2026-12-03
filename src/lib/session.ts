import "server-only";
import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { ObjectId } from "mongodb";
import { getSessionsCollection, getUsersCollection, UserDocument } from "@/lib/mongodb";

export const SESSION_COOKIE_NAME = "ls_session";
export const PENDING_COOKIE_NAME = "ls_pending";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const PENDING_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const TOKEN_REGEX = /^[a-f0-9]{64}$/;

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function isHttpsRequest(): Promise<boolean> {
  try {
    const headerStore = await headers();
    const proto = headerStore.get("x-forwarded-proto");
    if (proto) {
      return proto.split(",")[0].trim() === "https";
    }
    const origin = headerStore.get("origin") || headerStore.get("referer") || "";
    if (origin.startsWith("https://")) return true;
    if (origin.startsWith("http://")) return false;
  } catch {
    // Fallback below
  }
  return process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL);
}

async function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: await isHttpsRequest(),
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

export async function createAuthSession(userId: ObjectId): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const sessions = await getSessionsCollection();
  await sessions.insertOne({
    tokenHash: hashToken(rawToken),
    userId,
    type: "auth",
    createdAt: new Date(),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, await cookieOptions(expiresAt));
  cookieStore.delete(PENDING_COOKIE_NAME);
}

export async function createPendingSession(userId: ObjectId): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + PENDING_TTL_MS);

  const sessions = await getSessionsCollection();
  await sessions.insertOne({
    tokenHash: hashToken(rawToken),
    userId,
    type: "pending",
    createdAt: new Date(),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(PENDING_COOKIE_NAME, rawToken, await cookieOptions(expiresAt));
}

export async function deleteAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken && TOKEN_REGEX.test(rawToken)) {
    const sessions = await getSessionsCollection();
    await sessions.deleteOne({ tokenHash: hashToken(rawToken), type: "auth" });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function deletePendingSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(PENDING_COOKIE_NAME)?.value;

  if (rawToken && TOKEN_REGEX.test(rawToken)) {
    const sessions = await getSessionsCollection();
    await sessions.deleteOne({ tokenHash: hashToken(rawToken), type: "pending" });
  }

  cookieStore.delete(PENDING_COOKIE_NAME);
}

export async function revokeAllUserSessions(userId: ObjectId): Promise<void> {
  const sessions = await getSessionsCollection();
  await sessions.deleteMany({ userId });
}

/**
 * Resolves the currently authenticated and active user from the HTTP-only session cookie.
 * Returns null if missing, expired, revoked, inactive, or unapproved.
 */
export async function getAuthenticatedUser(): Promise<UserDocument | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || !TOKEN_REGEX.test(rawToken)) {
    return null;
  }

  const sessions = await getSessionsCollection();
  const session = await sessions.findOne({
    tokenHash: hashToken(rawToken),
    type: "auth",
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return null;
  }

  const users = await getUsersCollection();
  const user = await users.findOne({ _id: session.userId });

  if (!user || user.accountStatus !== "active" || !user.isActive) {
    await sessions.deleteOne({ _id: session._id });
    return null;
  }

  return user;
}

/**
 * Resolves a pending/newly-registered user from the signed pending session cookie.
 */
export async function getPendingSessionUser(): Promise<UserDocument | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(PENDING_COOKIE_NAME)?.value;
  if (!rawToken || !TOKEN_REGEX.test(rawToken)) {
    return null;
  }

  const sessions = await getSessionsCollection();
  const session = await sessions.findOne({
    tokenHash: hashToken(rawToken),
    type: "pending",
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return null;
  }

  const users = await getUsersCollection();
  return users.findOne({ _id: session.userId });
}
