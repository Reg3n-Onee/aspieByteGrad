import { beforeAll } from "vitest";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db } from "@/db/client";
import { courses, modules, contents, screeningQuestions, symptomQuestions } from "@/db/schema";

// Builds every table inside the in-memory test database, using the exact
// same migration file that would set up a real database. This runs once
// before any test in a file, so every test starts with real tables but
// zero rows.
//
// Course/questionnaire content is also seeded once here — a small made-up
// fixture, not the real course-data.json — because tests for things like
// enrolling or watching a video need at least one real course to point at.
beforeAll(() => {
  migrate(db, { migrationsFolder: "./drizzle" });

  db.insert(courses)
    .values({ id: 1, name: "Test Course", description: "A course used only in tests.", durationMinutes: 60 })
    .run();
  db.insert(modules).values({ id: 1, courseId: 1, name: "Test Module", sortOrder: 0 }).run();
  db.insert(contents)
    .values({
      id: 1,
      moduleId: 1,
      name: "Test Lesson",
      type: "video",
      durationSeconds: 120,
      videoUrl: "/legacy-media/test/index.mp4",
      sortOrder: 0,
    })
    .run();

  db.insert(screeningQuestions).values({ id: 1, symptomType: 1, question: "Test screening question?" }).run();
  db.insert(symptomQuestions).values({ symptomType: 1, question: "Test follow-up question?" }).run();
});
