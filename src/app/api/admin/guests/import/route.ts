import { randomBytes } from "node:crypto";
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

const importRowSchema = z.object({
  name: z.string().trim().min(2).max(100),
  targetType: z.enum(["phone", "link"]).optional(),
  phone: z.string().trim().max(30).optional().default(""),
  targetUrl: z.string().trim().max(500).optional().default(""),
  groupName: z.string().trim().max(60).optional(),
  tableNumber: z.string().trim().max(30).optional(),
  seatNumber: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(300).optional(),
});

const importPayloadSchema = z.object({
  rows: z.array(importRowSchema).min(1).max(2000),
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

  const parsed = importPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Format baris import tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const existing = await db
      .select({
        phone: guests.phone,
        targetType: guests.targetType,
        targetUrl: guests.targetUrl,
        name: guests.name,
      })
      .from(guests);
    const seenKeys = new Set(
      existing.map((e) => {
        const keyTarget =
          e.targetType === "link" && e.targetUrl ? e.targetUrl : e.phone;
        return `${e.name.toLowerCase()}::${keyTarget}`;
      })
    );

    const toInsert: (typeof guests.$inferInsert)[] = [];
    let skippedInvalid = 0;
    let skippedDuplicate = 0;

    for (const row of parsed.data.rows) {
      const isLinkRow =
        row.targetType === "link" ||
        (!row.phone.trim() && Boolean(row.targetUrl.trim()));

      if (isLinkRow) {
        const urlRes = normalizeTargetUrl(row.targetUrl);
        if (!urlRes.valid) {
          skippedInvalid += 1;
          continue;
        }
        const dedupeKey = `${row.name.toLowerCase()}::${urlRes.normalized}`;
        if (seenKeys.has(dedupeKey)) {
          skippedDuplicate += 1;
          continue;
        }
        seenKeys.add(dedupeKey);

        toInsert.push({
          name: row.name,
          slug: slugifyGuestName(row.name) || "tamu",
          phone: "",
          targetType: "link",
          targetUrl: urlRes.normalized,
          groupName: row.groupName || "Grup Komunitas / Angkatan",
          tableNumber: row.tableNumber || null,
          seatNumber: row.seatNumber || null,
          notes: row.notes || null,
          qrToken: buildQrToken(row.name),
        });
        continue;
      }

      const phoneRes = normalizeIndonesianPhone(row.phone);
      if (!phoneRes.valid) {
        skippedInvalid += 1;
        continue;
      }
      const dedupeKey = `${row.name.toLowerCase()}::${phoneRes.normalized}`;
      if (seenKeys.has(dedupeKey)) {
        skippedDuplicate += 1;
        continue;
      }
      seenKeys.add(dedupeKey);

      toInsert.push({
        name: row.name,
        slug: slugifyGuestName(row.name) || "tamu",
        phone: phoneRes.normalized,
        targetType: "phone",
        targetUrl: null,
        groupName: row.groupName || "Tamu Undangan",
        tableNumber: row.tableNumber || null,
        seatNumber: row.seatNumber || null,
        notes: row.notes || null,
        qrToken: buildQrToken(row.name),
      });
    }

    if (toInsert.length > 0) {
      await db.insert(guests).values(toInsert);
    }

    return NextResponse.json(
      {
        insertedCount: toInsert.length,
        skippedDuplicate,
        skippedInvalid,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengimpor data ke Neon Postgres." },
      { status: 500 }
    );
  }
}
