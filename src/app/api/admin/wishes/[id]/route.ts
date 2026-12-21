import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { rsvpWishes } from "@/db/schema";
import { requireFamilySession } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "ID ucapan tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(rsvpWishes)
      .where(eq(rsvpWishes.id, id))
      .returning({ id: rsvpWishes.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Ucapan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus ucapan." },
      { status: 500 }
    );
  }
}
