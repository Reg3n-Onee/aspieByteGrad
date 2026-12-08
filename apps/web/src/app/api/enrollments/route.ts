import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { courses, enrollments } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

// Enrolling a student in a course. Old project: enroll rows existed in the
// database schema but nothing in the server ever created one — there was
// no "Enroll" button wired up to anything real. This is that missing wire.
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await request.json();
  const courseId = Number(body.courseId);

  const course = db.select().from(courses).where(eq(courses.id, courseId)).get();
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const existing = db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, courseId)))
    .get();

  if (existing) {
    return NextResponse.json({ enrollmentId: existing.id });
  }

  const result = db
    .insert(enrollments)
    .values({ userId: user.id, courseId })
    .run();

  return NextResponse.json({ enrollmentId: Number(result.lastInsertRowid) }, { status: 201 });
}
