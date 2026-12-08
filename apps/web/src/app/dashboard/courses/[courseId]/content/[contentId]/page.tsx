import { readFile } from "fs/promises";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { contents, modules } from "@/db/schema";
import MarkComplete from "./MarkComplete";

// Replaces the old Content.jsx. The old version fetched the transcript
// file over the network from the Express server; here it's just a file
// under apps/web/public, so the server component reads it straight off
// disk — one less network round trip.
async function readTranscript(transcriptPath: string | null) {
  if (!transcriptPath) return null;
  try {
    const fullPath = path.join(process.cwd(), "public", transcriptPath);
    return await readFile(fullPath, "utf-8");
  } catch {
    return "Transcript unavailable.";
  }
}

export default async function ContentPage({
  params,
}: {
  params: Promise<{ courseId: string; contentId: string }>;
}) {
  const { courseId, contentId } = await params;
  const content = db.select().from(contents).where(eq(contents.id, Number(contentId))).get();
  if (!content) notFound();

  const parentModule = db.select().from(modules).where(eq(modules.id, content.moduleId)).get();

  // Content within a course is ordered by (module sortOrder, content
  // sortOrder); "previous"/"next" just walk that same flattened order.
  const courseContents = db
    .select({ id: contents.id })
    .from(contents)
    .innerJoin(modules, eq(contents.moduleId, modules.id))
    .where(eq(modules.courseId, Number(courseId)))
    .orderBy(modules.sortOrder, contents.sortOrder)
    .all();

  const index = courseContents.findIndex((c) => c.id === content.id);
  const previousContent = index > 0 ? courseContents[index - 1] : null;
  const nextContent = index < courseContents.length - 1 ? courseContents[index + 1] : null;

  const transcript = await readTranscript(content.transcriptPath);

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <MarkComplete contentId={content.id} />

      <p className="text-sm" style={{ color: "var(--color-secondary)" }}>
        {parentModule?.name}
      </p>
      <h1 className="mb-6 text-4xl font-normal" style={{ color: "var(--color-secondary)" }}>
        {content.name}
      </h1>

      {content.type === "video" && content.videoUrl ? (
        <div className="flex justify-center">
          <video key={content.videoUrl} controls className="h-[315px] w-[560px]">
            <source src={content.videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      ) : (
        <p style={{ color: "var(--color-secondary)" }}>
          This is a reading. Check the course materials for the full text.
        </p>
      )}

      <div className="mt-8 flex justify-center gap-4">
        <Link
          href={previousContent ? `/dashboard/courses/${courseId}/content/${previousContent.id}` : "#"}
          aria-disabled={!previousContent}
          className={`h-[40px] w-[200px] rounded-xl text-center text-xl leading-[40px] ${
            !previousContent ? "pointer-events-none opacity-40" : ""
          }`}
          style={{ background: "var(--color-primary)", color: "var(--color-ninth)" }}
        >
          Previous
        </Link>
        <Link
          href={nextContent ? `/dashboard/courses/${courseId}/content/${nextContent.id}` : `/dashboard/courses/${courseId}`}
          className="h-[40px] w-[200px] rounded-xl text-center text-xl leading-[40px]"
          style={{ background: "var(--color-eight)", color: "var(--color-ninth)" }}
        >
          {nextContent ? "Next" : "Back to course"}
        </Link>
      </div>

      {transcript && (
        <div
          className="mx-auto mt-6 h-[300px] w-[560px] overflow-y-auto rounded-lg p-4"
          style={{ background: "var(--color-fifth)", color: "var(--color-secondary)" }}
        >
          <p className="text-xl font-normal">Transcript</p>
          <hr className="my-1 w-[200px] border-black/50" />
          <p className="whitespace-pre-line text-sm">{transcript}</p>
        </div>
      )}
    </main>
  );
}
