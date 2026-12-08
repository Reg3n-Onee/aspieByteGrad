import { describe, it, expect, beforeEach } from "vitest";
import { db } from "@/db/client";
import { enrollments, contentProgress } from "@/db/schema";
import { resetDb } from "@/test/db-utils";
import { createTestUser } from "@/test/auth-helpers";
import { getCourseProgress, getCourseDetail } from "./courses";

describe("getCourseProgress", () => {
  beforeEach(() => resetDb());

  it("is 0% for a course with nothing completed", async () => {
    const { user } = await createTestUser();
    const [enrollment] = await db.insert(enrollments).values({ userId: user.id, courseId: 1 }).returning();

    expect(getCourseProgress(enrollment.id, 1)).toBe(0);
  });

  it("is 100% once every piece of content in the course is completed", async () => {
    const { user } = await createTestUser();
    const [enrollment] = await db.insert(enrollments).values({ userId: user.id, courseId: 1 }).returning();

    // The test fixture course (seeded in test/setup.ts) has exactly one piece of content.
    db.insert(contentProgress).values({ enrollmentId: enrollment.id, contentId: 1 }).run();

    expect(getCourseProgress(enrollment.id, 1)).toBe(100);
  });
});

describe("getCourseDetail", () => {
  beforeEach(() => resetDb());

  it("returns the course with its modules and contents nested", () => {
    const course = getCourseDetail(1);

    expect(course?.name).toBe("Test Course");
    expect(course?.modules).toHaveLength(1);
    expect(course?.modules[0].contents).toHaveLength(1);
    expect(course?.modules[0].contents[0].name).toBe("Test Lesson");
  });

  it("returns null for a course that doesn't exist", () => {
    expect(getCourseDetail(999)).toBeNull();
  });
});
