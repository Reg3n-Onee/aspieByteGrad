import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { resetDb } from "@/test/db-utils";
import { createTestUser } from "@/test/auth-helpers";
import { POST } from "./route";

function enrollRequest(body: unknown, cookieHeader?: string) {
  return new NextRequest("http://localhost/api/enrollments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/enrollments", () => {
  beforeEach(() => resetDb());

  it("rejects a request with no session", async () => {
    const res = await POST(enrollRequest({ courseId: 1 }));
    expect(res.status).toBe(401);
  });

  it("enrolls the signed-in user in a course", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await POST(enrollRequest({ courseId: 1 }, cookieHeader));

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.enrollmentId).toBeTypeOf("number");
  });

  it("re-enrolling in the same course returns the existing enrollment instead of a duplicate", async () => {
    const { cookieHeader } = await createTestUser();

    const first = await POST(enrollRequest({ courseId: 1 }, cookieHeader));
    const firstData = await first.json();

    const second = await POST(enrollRequest({ courseId: 1 }, cookieHeader));
    const secondData = await second.json();

    expect(secondData.enrollmentId).toBe(firstData.enrollmentId);
  });

  it("rejects enrolling in a course that doesn't exist", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await POST(enrollRequest({ courseId: 999 }, cookieHeader));
    expect(res.status).toBe(404);
  });
});
