"use client";

// Replaces the old SubjectDetails.jsx, which had the exact same
// expand/collapse behavior written out three separate times, once per
// module, with its own useState each time. One component, used once per
// module, does the same thing.
import { useState } from "react";
import Link from "next/link";
import type { Module, Content } from "@/db/schema";

export default function CurriculumAccordion({
  courseId,
  modules,
}: {
  courseId: number;
  modules: (Module & { contents: Content[] })[];
}) {
  const [openModuleId, setOpenModuleId] = useState<number | null>(modules[0]?.id ?? null);

  return (
    <div className="text-xl">
      {modules.map((module) => {
        const isOpen = openModuleId === module.id;
        return (
          <div key={module.id} className="mx-4 mt-3">
            <button
              onClick={() => setOpenModuleId(isOpen ? null : module.id)}
              className={`flex w-full justify-between border-2 p-2 ${isOpen ? "rounded-t-lg" : "rounded-lg"}`}
              style={{
                background: "var(--color-seventh)",
                color: "var(--color-ninth)",
                borderColor: "var(--color-primary)",
              }}
            >
              <h3 style={{ color: "var(--color-secondary)" }}>{module.name}</h3>
              <span className="text-2xl">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen &&
              module.contents.map((content, index) => (
                <div
                  key={content.id}
                  className={`border-x-2 p-3 text-sm ${
                    index === module.contents.length - 1 ? "rounded-b-lg border-b-2" : ""
                  }`}
                  style={{
                    background: "var(--color-seventh)",
                    color: "var(--color-ninth)",
                    borderColor: "var(--color-primary)",
                  }}
                >
                  <Link
                    href={`/dashboard/courses/${courseId}/content/${content.id}`}
                    className="text-xl"
                    style={{ color: "var(--color-secondary)" }}
                  >
                    {content.name}
                  </Link>
                </div>
              ))}
          </div>
        );
      })}
    </div>
  );
}
