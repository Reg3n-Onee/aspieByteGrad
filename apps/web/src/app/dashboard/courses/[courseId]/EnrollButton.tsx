"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EnrollButton({ courseId }: { courseId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    setLoading(true);
    await fetch("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    router.refresh();
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={loading}
      className="h-[40px] w-[150px] text-xl font-semibold"
      style={{ background: "#DE4C4C", color: "var(--color-tertiary)" }}
    >
      {loading ? "Enrolling…" : "Enroll"}
    </button>
  );
}
