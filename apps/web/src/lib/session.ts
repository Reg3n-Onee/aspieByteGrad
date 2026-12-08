import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users, type User } from "@/db/schema";
import { readSessionToken } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/session-cookie";

// Every protected page needs the same three steps (read the cookie, verify
// the token, load the user) — one helper instead of copy-pasting them into
// every page file.
//
// Pages and layouts call this with no arguments — next/headers' cookies()
// only works inside Next's own request handling, which is exactly where
// those run. API routes pass their `request` instead, which also lets
// tests call the route handler directly with a request they built
// themselves, cookie and all, instead of needing a real server running.
export async function getCurrentUser(request?: NextRequest): Promise<User | null> {
  const token = request
    ? request.cookies.get(SESSION_COOKIE)?.value
    : (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token ? await readSessionToken(token) : null;
  if (!session) return null;

  return db.select().from(users).where(eq(users.id, session.userId)).get() ?? null;
}
