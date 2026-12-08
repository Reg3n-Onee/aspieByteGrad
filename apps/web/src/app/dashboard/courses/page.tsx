import Link from "next/link";
import { db } from "@/db/client";
import { courses } from "@/db/schema";

// Replaces the old CoursesDetail.jsx catalog view — every course in the
// database, not just the ones the student is already enrolled in.
export default async function CoursesCatalogPage() {
  const allCourses = db.select().from(courses).all();

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-4xl font-semibold" style={{ color: "var(--color-secondary)" }}>
        Courses
      </h1>

      <div className="mt-6 flex flex-wrap gap-6">
        {allCourses.map((course) => (
          <Link
            key={course.id}
            href={`/dashboard/courses/${course.id}`}
            className="flex w-[320px] flex-col overflow-hidden rounded-md"
          >
            {course.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.coverImage}
                alt={course.name}
                className="h-[180px] w-full object-cover"
              />
            )}
            <div className="px-3 py-2" style={{ background: "var(--color-seventh)" }}>
              <h2 className="text-xl font-semibold text-[#1F1F1F]">{course.name}</h2>
              <p className="text-sm text-[#464646]">
                {Math.round(course.durationMinutes / 60)} hours
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
