import { randomBytes } from "node:crypto";
import { desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { guests, invitationSettings, rsvpWishes } from "@/db/schema";
import { requireFamilySession } from "@/lib/auth";
import {
  normalizeIndonesianPhone,
  normalizeTargetUrl,
  slugifyGuestName,
} from "@/lib/phone";
import {
  DEFAULT_WA_CAPTION_TEMPLATE,
  WA_TEMPLATE_SETTING_KEY,
} from "@/lib/wa-template";

const createGuestSchema = z.object({
  name: z.string().trim().min(2, "Nama tamu minimal 2 karakter").max(100),
  targetType: z.enum(["phone", "link"]).optional().default("phone"),
  phone: z.string().trim().max(30).optional().default(""),
  targetUrl: z.string().trim().max(500).optional().default(""),
  groupName: z.string().trim().max(60).optional(),
  tableNumber: z.string().trim().max(30).optional(),
  seatNumber: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(300).optional(),
});

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(500),
});

function buildQrToken(name: string): string {
  const prefix =
    name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6) || "GUEST";
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `EA-2027-${prefix}-${rand}`;
}

export async function GET() {
  try {
    await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const [guestRows, wishRows, settingRows] = await Promise.all([
      db.select().from(guests).orderBy(desc(guests.createdAt)),
      db.select().from(rsvpWishes).orderBy(desc(rsvpWishes.createdAt)),
      db
        .select()
        .from(invitationSettings)
        .where(eq(invitationSettings.key, WA_TEMPLATE_SETTING_KEY))
        .limit(1),
    ]);

    return NextResponse.json({
      guests: guestRows,
      wishes: wishRows,
      waTemplate: settingRows[0]?.value ?? DEFAULT_WA_CAPTION_TEMPLATE,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data tamu dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = createGuestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 }
    );
  }

  let normalizedPhone = "";
  let normalizedUrl: string | null = null;

  if (parsed.data.targetType === "link") {
    const urlCheck = normalizeTargetUrl(parsed.data.targetUrl);
    if (!urlCheck.valid) {
      return NextResponse.json(
        { error: urlCheck.error ?? "Tautan grup tidak valid." },
        { status: 400 }
      );
    }
    normalizedUrl = urlCheck.normalized;
  } else {
    const phoneCheck = normalizeIndonesianPhone(parsed.data.phone);
    if (!phoneCheck.valid) {
      return NextResponse.json(
        { error: phoneCheck.error ?? "Nomor HP tidak valid." },
        { status: 400 }
      );
    }
    normalizedPhone = phoneCheck.normalized;
  }

  try {
    const db = getDb();
    const [created] = await db
      .insert(guests)
      .values({
        name: parsed.data.name,
        slug: slugifyGuestName(parsed.data.name) || "tamu",
        phone: normalizedPhone,
        targetType: parsed.data.targetType,
        targetUrl: normalizedUrl,
        groupName: parsed.data.groupName || "Tamu Undangan",
        tableNumber: parsed.data.tableNumber || null,
        seatNumber: parsed.data.seatNumber || null,
        notes: parsed.data.notes || null,
        qrToken: buildQrToken(parsed.data.name),
      })
      .returning();

    return NextResponse.json({ guest: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambahkan tamu ke database." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = bulkDeleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Daftar ID tidak valid." }, { status: 400 });
  }

  try {
    const db = getDb();
    await db.delete(guests).where(inArray(guests.id, parsed.data.ids));
    return NextResponse.json({ ok: true, deleted: parsed.data.ids.length });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus tamu terpilih." },
      { status: 500 }
    );
  }
}
