import { eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { courses, modules, contents, enrollments, contentProgress } from "@/db/schema";

// Old project computed "progress" by storing a progressBar percentage
// column and updating it by hand (server/controllers/authControllers.js
// never actually did — nothing in the old code ever wrote to it). Here it's
// derived every time from how many pieces of content are marked done,
// divided by how many exist in the course — it can never go stale or
// disagree with what's actually been completed.
export function getCourseProgress(enrollmentId: number, courseId: number) {
  const courseContents = db
    .select({ id: contents.id })
    .from(contents)
    .innerJoin(modules, eq(contents.moduleId, modules.id))
    .where(eq(modules.courseId, courseId))
    .all();

  if (courseContents.length === 0) return 0;

  const completed = db
    .select({ contentId: contentProgress.contentId })
    .from(contentProgress)
    .where(eq(contentProgress.enrollmentId, enrollmentId))
    .all();

  const contentIds = new Set(courseContents.map((c) => c.id));
  const completedCount = completed.filter((c) => contentIds.has(c.contentId)).length;

  return Math.round((completedCount / courseContents.length) * 100);
}

export function getEnrolledCourses(userId: number) {
  const rows = db
    .select({
      enrollmentId: enrollments.id,
      courseId: courses.id,
      courseName: courses.name,
      coverImage: courses.coverImage,
    })
    .from(enrollments)
    .innerJoin(courses, eq(enrollments.courseId, courses.id))
    .where(eq(enrollments.userId, userId))
    .all();

  return rows.map((row) => ({
    ...row,
    progress: getCourseProgress(row.enrollmentId, row.courseId),
  }));
}

export function getCourseDetail(courseId: number) {
  const course = db.select().from(courses).where(eq(courses.id, courseId)).get();
  if (!course) return null;

  const courseModules = db
    .select()
    .from(modules)
    .where(eq(modules.courseId, courseId))
    .orderBy(modules.sortOrder)
    .all();

  const moduleIds = courseModules.map((m) => m.id);
  const allContents = moduleIds.length
    ? db
        .select()
        .from(contents)
        .where(inArray(contents.moduleId, moduleIds))
        .orderBy(contents.sortOrder)
        .all()
    : [];

  return {
    ...course,
    modules: courseModules.map((module) => ({
      ...module,
      contents: allContents.filter((c) => c.moduleId === module.id),
    })),
  };
}
