import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/session";
import { THEME_NAMES, MIN_FONT_SIZE, MAX_FONT_SIZE } from "@/lib/themes";

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const body = await request.json();
  const update: Partial<{ theme: typeof THEME_NAMES[number]; fontSize: number }> = {};

  if (body.theme !== undefined) {
    if (!THEME_NAMES.includes(body.theme)) {
      return NextResponse.json({ error: "Unknown theme" }, { status: 400 });
    }
    update.theme = body.theme;
  }

  if (body.fontSize !== undefined) {
    const size = Number(body.fontSize);
    if (!Number.isInteger(size) || size < MIN_FONT_SIZE || size > MAX_FONT_SIZE) {
      return NextResponse.json({ error: "Font size out of range" }, { status: 400 });
    }
    update.fontSize = size;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  db.update(users).set(update).where(eq(users.id, user.id)).run();

  return NextResponse.json({ ok: true });
}
