import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { symptomQuestions } from "@/db/schema";

export async function GET(request: NextRequest) {
  const symptomType = Number(request.nextUrl.searchParams.get("type"));
  if (!symptomType) {
    return NextResponse.json({ error: "Missing symptom type" }, { status: 400 });
  }

  const questions = db
    .select()
    .from(symptomQuestions)
    .where(eq(symptomQuestions.symptomType, symptomType))
    .all();

  return NextResponse.json(questions);
}
