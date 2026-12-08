import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { assessments } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";

// Saves the result of a completed assessment: the 3 symptom types that
// scored highest in the short screening round, the final per-symptom
// scores, and the behavior profile the model (run in the browser —
// see dashboard/assessment/AssessmentFlow.tsx) predicted from them.
export async function POST(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await request.json();
  const { topSymptomTypes, finalScores, predictedProfile } = body;

  if (!Array.isArray(topSymptomTypes) || typeof finalScores !== "object" || finalScores === null) {
    return NextResponse.json({ error: "Invalid assessment payload" }, { status: 400 });
  }

  const profile = Number(predictedProfile);
  if (!Number.isInteger(profile)) {
    return NextResponse.json({ error: "Invalid predicted profile" }, { status: 400 });
  }

  db.insert(assessments)
    .values({
      userId: user.id,
      topSymptomTypes: JSON.stringify(topSymptomTypes),
      finalScores: JSON.stringify(finalScores),
      predictedProfile: profile,
    })
    .run();

  return NextResponse.json({ ok: true });
}
