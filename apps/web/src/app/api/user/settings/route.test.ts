import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { resetDb } from "@/test/db-utils";
import { createTestUser } from "@/test/auth-helpers";
import { PATCH } from "./route";

function settingsRequest(body: unknown, cookieHeader?: string) {
  return new NextRequest("http://localhost/api/user/settings", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/user/settings", () => {
  beforeEach(() => resetDb());

  it("rejects a request with no session", async () => {
    const res = await PATCH(settingsRequest({ theme: "dark" }));
    expect(res.status).toBe(401);
  });

  it("updates the theme and font size", async () => {
    const { user, cookieHeader } = await createTestUser();
    const res = await PATCH(settingsRequest({ theme: "dark", fontSize: 20 }, cookieHeader));
    expect(res.status).toBe(200);

    const updated = db.select().from(users).where(eq(users.id, user.id)).get();
    expect(updated?.theme).toBe("dark");
    expect(updated?.fontSize).toBe(20);
  });

  it("rejects an unknown theme name", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await PATCH(settingsRequest({ theme: "neon" }, cookieHeader));
    expect(res.status).toBe(400);
  });

  it("rejects a font size outside the allowed range", async () => {
    const { cookieHeader } = await createTestUser();
    const res = await PATCH(settingsRequest({ fontSize: 100 }, cookieHeader));
    expect(res.status).toBe(400);
  });
});
