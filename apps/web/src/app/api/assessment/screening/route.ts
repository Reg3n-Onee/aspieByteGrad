import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { screeningQuestions } from "@/db/schema";

export async function GET() {
  const questions = db.select().from(screeningQuestions).all();
  return NextResponse.json(questions);
}
