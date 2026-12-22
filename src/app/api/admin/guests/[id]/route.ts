import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { guests } from "@/db/schema";
import { requireFamilySession } from "@/lib/auth";
import {
  normalizeIndonesianPhone,
  normalizeTargetUrl,
  slugifyGuestName,
} from "@/lib/phone";

const patchGuestSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  targetType: z.enum(["phone", "link"]).optional(),
  phone: z.string().trim().max(30).optional(),
  targetUrl: z.string().trim().max(500).nullable().optional(),
  groupName: z.string().trim().max(60).optional(),
  tableNumber: z.string().trim().max(30).nullable().optional(),
  seatNumber: z.string().trim().max(30).nullable().optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  waSent: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  let session;
  try {
    session = await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "ID tamu tidak valid." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = patchGuestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 }
    );
  }

  const updateData: Partial<typeof guests.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (parsed.data.name !== undefined) {
    updateData.name = parsed.data.name;
    updateData.slug = slugifyGuestName(parsed.data.name) || "tamu";
  }

  if (parsed.data.targetType === "link") {
    const urlCheck = normalizeTargetUrl(parsed.data.targetUrl ?? "");
    if (!urlCheck.valid) {
      return NextResponse.json(
        { error: urlCheck.error ?? "Tautan grup tidak valid." },
        { status: 400 }
      );
    }
    updateData.targetType = "link";
    updateData.targetUrl = urlCheck.normalized;
    updateData.phone = "";
  } else if (parsed.data.targetType === "phone") {
    const phoneCheck = normalizeIndonesianPhone(parsed.data.phone ?? "");
    if (!phoneCheck.valid) {
      return NextResponse.json(
        { error: phoneCheck.error ?? "Nomor HP tidak valid." },
        { status: 400 }
      );
    }
    updateData.targetType = "phone";
    updateData.phone = phoneCheck.normalized;
    updateData.targetUrl = null;
  } else {
    if (parsed.data.phone !== undefined) {
      const phoneCheck = normalizeIndonesianPhone(parsed.data.phone);
      if (!phoneCheck.valid) {
        return NextResponse.json(
          { error: phoneCheck.error ?? "Nomor HP tidak valid." },
          { status: 400 }
        );
      }
      updateData.phone = phoneCheck.normalized;
    }

    if (parsed.data.targetUrl !== undefined) {
      if (parsed.data.targetUrl) {
        const urlCheck = normalizeTargetUrl(parsed.data.targetUrl);
        if (!urlCheck.valid) {
          return NextResponse.json(
            { error: urlCheck.error ?? "Tautan grup tidak valid." },
            { status: 400 }
          );
        }
        updateData.targetUrl = urlCheck.normalized;
      } else {
        updateData.targetUrl = null;
      }
    }
  }

  if (parsed.data.groupName !== undefined) {
    updateData.groupName = parsed.data.groupName || "Tamu Undangan";
  }
  if (parsed.data.tableNumber !== undefined) {
    updateData.tableNumber = parsed.data.tableNumber || null;
  }
  if (parsed.data.seatNumber !== undefined) {
    updateData.seatNumber = parsed.data.seatNumber || null;
  }
  if (parsed.data.notes !== undefined) {
    updateData.notes = parsed.data.notes || null;
  }
  if (parsed.data.waSent !== undefined) {
    updateData.waSent = parsed.data.waSent;
    updateData.waSentAt = parsed.data.waSent ? new Date() : null;
    updateData.waSentBy = parsed.data.waSent ? session.operator : null;
  }

  try {
    const db = getDb();
    const [updated] = await db
      .update(guests)
      .set(updateData)
      .where(eq(guests.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Data tamu tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ guest: updated });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui data tamu." },
      { status: 500 }
    );
  }
}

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
    return NextResponse.json({ error: "ID tamu tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    const deleted = await db
      .delete(guests)
      .where(eq(guests.id, id))
      .returning({ id: guests.id });

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Data tamu tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus data tamu." },
      { status: 500 }
    );
  }
}
