import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { guests, rsvpWishes } from "@/db/schema";
import { slugifyGuestName } from "@/lib/phone";
import type { AttendanceStatus, WishEntry } from "@/types/invitation";

const createWishSchema = z.object({
  guestName: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  attendance: z.enum(["hadir", "tidak_hadir", "masih_ragu"]),
  guestCount: z.number().int().min(0).max(10),
  message: z.string().trim().min(2, "Ucapan minimal 2 karakter").max(500),
});

function formatRelativeOrDate(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select({
        id: rsvpWishes.id,
        guestName: rsvpWishes.guestName,
        attendance: rsvpWishes.attendance,
        guestCount: rsvpWishes.guestCount,
        message: rsvpWishes.message,
        createdAt: rsvpWishes.createdAt,
      })
      .from(rsvpWishes)
      .orderBy(desc(rsvpWishes.createdAt))
      .limit(100);

    const formatted: WishEntry[] = rows.map((r) => ({
      id: r.id,
      guestName: r.guestName,
      attendance: (r.attendance as AttendanceStatus) || "hadir",
      guestCount: r.guestCount,
      message: r.message,
      createdAt: formatRelativeOrDate(r.createdAt),
    }));

    return NextResponse.json({ wishes: formatted });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat ucapan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = createWishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const slug = slugifyGuestName(parsed.data.guestName);
    const matchedGuest = slug
      ? await db
          .select({ id: guests.id })
          .from(guests)
          .where(eq(guests.slug, slug))
          .limit(1)
      : [];

    const count =
      parsed.data.attendance === "hadir"
        ? Math.max(1, parsed.data.guestCount)
        : 0;

    const [inserted] = await db
      .insert(rsvpWishes)
      .values({
        guestId: matchedGuest[0]?.id ?? null,
        guestName: parsed.data.guestName,
        attendance: parsed.data.attendance,
        guestCount: count,
        message: parsed.data.message,
      })
      .returning();

    const entry: WishEntry = {
      id: inserted.id,
      guestName: inserted.guestName,
      attendance: inserted.attendance as AttendanceStatus,
      guestCount: inserted.guestCount,
      message: inserted.message,
      createdAt: formatRelativeOrDate(inserted.createdAt),
    };

    return NextResponse.json({ wish: entry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan ucapan ke database." },
      { status: 500 }
    );
  }
}
