import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { assessments } from "@/db/schema";
import { resetDb } from "@/test/db-utils";
import { createTestUser } from "@/test/auth-helpers";
import { POST } from "./route";

function submitRequest(body: unknown, cookieHeader?: string) {
  return new NextRequest("http://localhost/api/assessment/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/assessment/submit", () => {
  beforeEach(() => resetDb());

  const validPayload = {
    topSymptomTypes: [1, 2, 3],
    finalScores: { 1: 4, 2: 10, 3: 2, 4: 0, 5: 0, 6: 0 },
    predictedProfile: 2,
  };

  it("rejects a request with no session", async () => {
    const res = await POST(submitRequest(validPayload));
    expect(res.status).toBe(401);
  });

  it("saves a completed assessment for the signed-in user", async () => {
    const { user, cookieHeader } = await createTestUser();
    const res = await POST(submitRequest(validPayload, cookieHeader));
    expect(res.status).toBe(200);

    const saved = db.select().from(assessments).where(eq(assessments.userId, user.id)).get();
    expect(saved?.predictedProfile).toBe(2);
    expect(JSON.parse(saved!.topSymptomTypes)).toEqual([1, 2, 3]);
  });

  it("rejects a malformed payload", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await POST(submitRequest({ topSymptomTypes: "nope" }, cookieHeader));
    expect(res.status).toBe(400);
  });
});
