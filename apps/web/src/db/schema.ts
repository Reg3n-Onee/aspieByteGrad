import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

// One table instead of the old project's scattered "user" / "guardianPortal" tables.
// Guardians are just users with role "guardian" — simpler to query, simpler to protect.
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["student", "guardian"] })
    .notNull()
    .default("student"),
  // Accessibility settings used to live only in React state (reset on every
  // page reload). Storing them on the user means they follow you between
  // devices and survive closing the tab.
  theme: text("theme", { enum: ["light", "dark", "halloween", "summer"] })
    .notNull()
    .default("light"),
  fontSize: integer("font_size").notNull().default(16),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// A course (e.g. "IBM Data Science"). Old project: course -> program -> module
// -> content, a 4-level chain where "program" never had more than one row
// per course. We dropped "program" — course -> module -> content says the
// same thing with one fewer table to join through.
export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  coverImage: text("cover_image"),
});

export type Course = typeof courses.$inferSelect;

// A module is a chapter within a course ("Defining Data Science and What
// Data Scientists Do"). sortOrder keeps the curriculum in the order the
// course was designed in, not whatever order SQLite happens to return rows.
export const modules = sqliteTable("modules", {
  id: integer("id").primaryKey(),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type Module = typeof modules.$inferSelect;

// A single lesson inside a module: either a short video or a plain reading.
export const contents = sqliteTable("contents", {
  id: integer("id").primaryKey(),
  moduleId: integer("module_id")
    .notNull()
    .references(() => modules.id),
  name: text("name").notNull(),
  type: text("type", { enum: ["video", "reading"] }).notNull(),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  videoUrl: text("video_url"),
  transcriptPath: text("transcript_path"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type Content = typeof contents.$inferSelect;

// A student enrolling in a course. One row per (user, course).
export const enrollments = sqliteTable("enrollments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type Enrollment = typeof enrollments.$inferSelect;

// Which pieces of content a student has finished. Progress bar percentage is
// just "completed contents / total contents in the course" — computed on
// read, never stored, so it can never drift out of sync.
export const contentProgress = sqliteTable("content_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  enrollmentId: integer("enrollment_id")
    .notNull()
    .references(() => enrollments.id),
  contentId: integer("content_id")
    .notNull()
    .references(() => contents.id),
  completedAt: integer("completed_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type ContentProgress = typeof contentProgress.$inferSelect;

// The first, short questionnaire ("level one" in the old project). Every
// question is tagged with which symptom type it screens for; the three
// highest-scoring types get a deeper follow-up (see symptomQuestions).
export const screeningQuestions = sqliteTable("screening_questions", {
  id: integer("id").primaryKey(),
  symptomType: integer("symptom_type").notNull(),
  question: text("question").notNull(),
});

export type ScreeningQuestion = typeof screeningQuestions.$inferSelect;

// The longer, per-symptom follow-up questions (old project: six separate
// tables, one per symptom — "inattention", "depression", etc. — all with
// the exact same two columns). One table with a symptomType column is the
// same data with five fewer tables to keep in sync.
export const symptomQuestions = sqliteTable("symptom_questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  symptomType: integer("symptom_type").notNull(),
  question: text("question").notNull(),
});

export type SymptomQuestion = typeof symptomQuestions.$inferSelect;

// The result of one completed assessment: which 3 symptom types scored
// highest, the final per-symptom scores fed into the model, and the
// model's predicted behavior profile (0-4). Stored as JSON text because
// it's a handful of numbers we only ever read back as a whole, not query.
export const assessments = sqliteTable("assessments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  topSymptomTypes: text("top_symptom_types").notNull(),
  finalScores: text("final_scores").notNull(),
  predictedProfile: integer("predicted_profile").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type Assessment = typeof assessments.$inferSelect;
