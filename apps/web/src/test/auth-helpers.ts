import { db } from "@/db/client";
import { users } from "@/db/schema";
import { hashPassword, createSessionToken } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/session-cookie";

// Creates a signed-up user directly in the test database and returns a
// ready-to-use Cookie header value for it — so a test for, say, enrolling
// in a course doesn't have to go through the signup/login endpoints first
// just to get a logged-in request.
export async function createTestUser(overrides: Partial<typeof users.$inferInsert> = {}) {
  const passwordHash = await hashPassword("password123");
  const [user] = await db
    .insert(users)
    .values({
      firstName: "Test",
      lastName: "User",
      email: "test-user@example.com",
      passwordHash,
      ...overrides,
    })
    .returning();

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    role: user.role as "student" | "guardian",
  });

  return { user, cookieHeader: `${SESSION_COOKIE}=${token}` };
}
