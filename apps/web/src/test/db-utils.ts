import { db } from "@/db/client";
import { users, enrollments, contentProgress, assessments } from "@/db/schema";

// Call this between tests that touch the database, so one test's data
// (e.g. an email it signed up with) never leaks into the next test.
// Courses/modules/contents/questions are left alone — they're fixture data
// seeded once in test/setup.ts, not per-test state.
export function resetDb() {
  db.delete(contentProgress).run();
  db.delete(enrollments).run();
  db.delete(assessments).run();
  db.delete(users).run();
}
