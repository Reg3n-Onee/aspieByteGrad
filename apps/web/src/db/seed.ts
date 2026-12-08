// Loads the old project's course content and questionnaire into the new
// database. Run with: pnpm db:seed
//
// The data itself came out of the old server/aspieByteGrad.db and
// server/behavior.db files once, via a one-off script, and was saved as
// plain JSON (seed/course-data.json) so this doesn't depend on those old
// database files still being around on disk.
import { db } from "./client";
import { courses, modules, contents, screeningQuestions, symptomQuestions } from "./schema";
import courseData from "./seed/course-data.json";

type SeedContent = {
  contentId: number;
  name: string;
  type: "video" | "reading";
  durationSeconds: number;
  videoUrl: string | null;
  transcriptPath: string | null;
};

type SeedModule = {
  moduleId: number;
  name: string;
  contents: SeedContent[];
};

type SeedCourse = {
  courseId: number;
  name: string;
  description: string;
  durationMinutes: number;
  coverImage: string | null;
  modules: SeedModule[];
};

function seed() {
  for (const course of courseData.courses as SeedCourse[]) {
    db.insert(courses)
      .values({
        id: course.courseId,
        name: course.name,
        description: course.description,
        durationMinutes: course.durationMinutes,
        coverImage: course.coverImage,
      })
      .onConflictDoNothing()
      .run();

    course.modules.forEach((module, moduleIndex) => {
      db.insert(modules)
        .values({
          id: module.moduleId,
          courseId: course.courseId,
          name: module.name,
          sortOrder: moduleIndex,
        })
        .onConflictDoNothing()
        .run();

      module.contents.forEach((content, contentIndex) => {
        db.insert(contents)
          .values({
            id: content.contentId,
            moduleId: module.moduleId,
            name: content.name,
            type: content.type,
            durationSeconds: content.durationSeconds,
            videoUrl: content.videoUrl,
            transcriptPath: content.transcriptPath,
            sortOrder: contentIndex,
          })
          .onConflictDoNothing()
          .run();
      });
    });
  }

  for (const question of courseData.screeningQuestions) {
    db.insert(screeningQuestions)
      .values({
        id: question.id,
        symptomType: question.symptomType,
        question: question.question,
      })
      .onConflictDoNothing()
      .run();
  }

  for (const question of courseData.symptomQuestions) {
    db.insert(symptomQuestions)
      .values({
        symptomType: question.symptomType,
        question: question.question,
      })
      .onConflictDoNothing()
      .run();
  }

  console.log(
    `Seeded ${courseData.courses.length} courses, ${courseData.screeningQuestions.length} screening questions, ${courseData.symptomQuestions.length} symptom questions.`,
  );
}

seed();
