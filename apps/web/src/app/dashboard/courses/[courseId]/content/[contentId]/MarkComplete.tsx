"use client";

import { useEffect } from "react";

// Fires once when a content page is opened, telling the server "this
// student has now seen this lesson" — see /api/progress. A tiny client
// component instead of doing this during the server component's render,
// which should only ever read data, never write it.
export default function MarkComplete({ contentId }: { contentId: number }) {
  useEffect(() => {
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentId }),
    });
  }, [contentId]);

  return null;
}
