import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { enrollments, contentProgress } from "@/db/schema";
import { resetDb } from "@/test/db-utils";
import { createTestUser } from "@/test/auth-helpers";
import { POST } from "./route";

function progressRequest(body: unknown, cookieHeader?: string) {
  return new NextRequest("http://localhost/api/progress", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/progress", () => {
  beforeEach(() => resetDb());

  it("rejects marking progress for a course the user isn't enrolled in", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await POST(progressRequest({ contentId: 1 }, cookieHeader));
    expect(res.status).toBe(403);
  });

  it("marks a lesson complete once enrolled", async () => {
    const { user, cookieHeader } = await createTestUser();
    db.insert(enrollments).values({ userId: user.id, courseId: 1 }).run();

    const res = await POST(progressRequest({ contentId: 1 }, cookieHeader));
    expect(res.status).toBe(200);
  });

  it("doesn't create a duplicate record for the same lesson", async () => {
    const { user, cookieHeader } = await createTestUser();
    db.insert(enrollments).values({ userId: user.id, courseId: 1 }).run();

    await POST(progressRequest({ contentId: 1 }, cookieHeader));
    await POST(progressRequest({ contentId: 1 }, cookieHeader));

    const enrollment = db.select().from(enrollments).where(eq(enrollments.userId, user.id)).get();
    const rows = db.select().from(contentProgress).all();

    expect(rows.filter((r) => r.enrollmentId === enrollment!.id)).toHaveLength(1);
  });
});
