import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { contents, modules, enrollments, contentProgress } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

// Marks one piece of content (a video or reading) as finished for the
// signed-in student. Called when a student opens a content page — see
// dashboard/courses/[courseId]/content/[contentId]/page.tsx.
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await request.json();
  const contentId = Number(body.contentId);

  const content = db
    .select({ moduleId: contents.moduleId })
    .from(contents)
    .where(eq(contents.id, contentId))
    .get();
  if (!content) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  const parentModule = db
    .select({ courseId: modules.courseId })
    .from(modules)
    .where(eq(modules.id, content.moduleId))
    .get();
  if (!parentModule) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  const enrollment = db
    .select()
    .from(enrollments)
    .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, parentModule.courseId)))
    .get();
  if (!enrollment) {
    return NextResponse.json({ error: "Not enrolled in this course" }, { status: 403 });
  }

  const already = db
    .select()
    .from(contentProgress)
    .where(
      and(
        eq(contentProgress.enrollmentId, enrollment.id),
        eq(contentProgress.contentId, contentId),
      ),
    )
    .get();

  if (!already) {
    db.insert(contentProgress)
      .values({ enrollmentId: enrollment.id, contentId })
      .run();
  }

  return NextResponse.json({ ok: true });
}
