import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { courses } from "@/db/schema";

export async function GET() {
  const allCourses = db.select().from(courses).all();
  return NextResponse.json(allCourses);
}
