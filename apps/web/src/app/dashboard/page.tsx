import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getEnrolledCourses } from "@/lib/courses";

// Replaces the old Home.jsx + Courses.jsx: the logged-in student's own
// course list with a progress percentage for each one. Nothing here
// touches the stress-detection wearable code from the old project — that
// needs the physical Arduino device and is out of scope for this pass.
export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  const enrolled = user ? getEnrolledCourses(user.id) : [];

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="text-4xl font-semibold" style={{ color: "var(--color-secondary)" }}>
        My Courses
      </h1>

      {enrolled.length === 0 ? (
        <p className="mt-6 text-lg" style={{ color: "var(--color-secondary)" }}>
          You haven&apos;t enrolled in any courses yet.{" "}
          <Link href="/dashboard/courses" className="underline">
            Browse courses
          </Link>
          .
        </p>
      ) : (
        <div className="mt-6 flex flex-col gap-4">
          {enrolled.map((course) => (
            <Link
              key={course.enrollmentId}
              href={`/dashboard/courses/${course.courseId}`}
              className="flex overflow-hidden rounded-md"
              style={{ background: "var(--color-quartary)" }}
            >
              <div className="flex-1 px-4 py-3">
                <h2 className="text-xl font-semibold text-[#1F1F1F]">aspieByte</h2>
                <hr className="my-1 border-black" />
                <p className="my-2 text-xl font-bold text-[#2F2F2F]">{course.courseName}</p>
                <h4 className="text-lg font-medium text-[#464646]">
                  Progress: {course.progress}%
                </h4>
              </div>
              {course.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={course.coverImage}
                  alt={course.courseName}
                  className="h-[150px] w-[250px] object-cover"
                />
              )}
            </Link>
          ))}
        </div>
      )}

      <Link
        href="/dashboard/courses"
        className="mt-8 inline-block rounded-md px-4 py-2 font-semibold"
        style={{ background: "var(--color-eight)", color: "var(--color-ninth)" }}
      >
        Browse all courses
      </Link>
    </main>
  );
}
