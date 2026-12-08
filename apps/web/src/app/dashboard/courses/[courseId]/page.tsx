import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { enrollments } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { getCourseDetail } from "@/lib/courses";
import EnrollButton from "./EnrollButton";
import CurriculumAccordion from "./CurriculumAccordion";

// Replaces the old Subject.jsx / SubjectDetails.jsx pair — one page that
// shows the course description and, once you look at the curriculum,
// expands into the module/content tree.
export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = getCourseDetail(Number(courseId));
  if (!course) notFound();

  const user = await getCurrentUser();
  const isEnrolled = user
    ? !!db
        .select()
        .from(enrollments)
        .where(and(eq(enrollments.userId, user.id), eq(enrollments.courseId, course.id)))
        .get()
    : false;

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-4xl font-bold">{course.name}</h1>
      <p className="mt-1 text-lg text-[#464646]">
        duration: {Math.round(course.durationMinutes / 60)} hours
      </p>

      <div className="mt-5">
        {isEnrolled ? (
          <span className="font-medium" style={{ color: "var(--color-secondary)" }}>
            You&apos;re enrolled in this course.
          </span>
        ) : (
          <EnrollButton courseId={course.id} />
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4 md:flex-row">
        <div
          className="flex-1 rounded-lg p-3"
          style={{ background: "var(--color-fifth)", color: "var(--color-secondary)" }}
        >
          <h3 className="text-lg font-semibold">About the course</h3>
          <p className="mt-2 whitespace-pre-line text-base">{course.description}</p>
        </div>

        <div className="flex-1 rounded-lg p-3" style={{ background: "var(--color-primary)" }}>
          <h3 className="mb-2 text-lg font-semibold">Curriculum</h3>
          <CurriculumAccordion courseId={course.id} modules={course.modules} />
        </div>
      </div>
    </main>
  );
}
