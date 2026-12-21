import { readdir } from "node:fs/promises";
import path from "node:path";
import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { InvitationClientApp } from "@/components/InvitationClientApp";
import {
  resolveGuestFromSearch,
  VIOLET_PAPILLON_DUMMY,
} from "@/data/wedding-dummy";
import { getDb } from "@/db";
import { guests, rsvpWishes } from "@/db/schema";
import { slugifyGuestName } from "@/lib/phone";
import type {
  AttendanceStatus,
  AudioTrack,
  GuestInfo,
  WishEntry,
} from "@/types/invitation";

export const dynamic = "force-dynamic";

type SearchParamsPromise = Promise<{
  to?: string | string[];
  dear?: string | string[];
  kepada?: string | string[];
}>;

function extractGuestParam(
  params: Awaited<SearchParamsPromise>
): string | undefined {
  const raw = params.to ?? params.kepada ?? params.dear;
  return Array.isArray(raw) ? raw[0] : raw;
}

async function resolvePublicGuestSafe(rawName: string | undefined): Promise<GuestInfo> {
  const fallback = resolveGuestFromSearch(rawName, VIOLET_PAPILLON_DUMMY);
  const cleaned = (rawName ?? "").trim();
  if (!cleaned) return fallback;

  try {
    const db = getDb();
    const slug = slugifyGuestName(cleaned);
    if (!slug) return fallback;

    // Hanya ambil kolom non-sensitif (JANGAN pernah query/kirim phone ke halaman publik)
    const rows = await db
      .select({
        slug: guests.slug,
        name: guests.name,
        tableNumber: guests.tableNumber,
        seatNumber: guests.seatNumber,
        qrToken: guests.qrToken,
        groupName: guests.groupName,
      })
      .from(guests)
      .where(eq(guests.slug, slug))
      .limit(1);

    if (rows[0]) {
      return {
        slug: rows[0].slug,
        name: rows[0].name,
        tableNumber: rows[0].tableNumber ?? "Tamu Kehormatan",
        seatNumber: rows[0].seatNumber ?? "-",
        qrCodeValue: rows[0].qrToken,
        vipGroup: rows[0].groupName,
      };
    }
  } catch {
    // Graceful fallback ke resolver default
  }

  return fallback;
}

async function loadPublicWishesSafe(): Promise<WishEntry[]> {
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
      .limit(80);

    if (rows.length === 0) return [];

    return rows.map((r) => ({
      id: r.id,
      guestName: r.guestName,
      attendance: (r.attendance as AttendanceStatus) || "hadir",
      guestCount: r.guestCount,
      message: r.message,
      createdAt: new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(r.createdAt),
    }));
  } catch {
    return VIOLET_PAPILLON_DUMMY.initialWishes;
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}): Promise<Metadata> {
  const sp = await searchParams;
  const guest = resolveGuestFromSearch(
    extractGuestParam(sp),
    VIOLET_PAPILLON_DUMMY
  );

  return {
    title: `${VIOLET_PAPILLON_DUMMY.coupleDisplayTitle} — Undangan untuk ${guest.name}`,
    description: `Kepada Yth. ${guest.name}, kami mengundang Anda menghadiri pernikahan ${VIOLET_PAPILLON_DUMMY.coupleDisplayTitle} (${VIOLET_PAPILLON_DUMMY.eventDateLabel}).`,
    openGraph: {
      title: `The Wedding of ${VIOLET_PAPILLON_DUMMY.coupleDisplayTitle}`,
      description: `Undangan khusus untuk ${guest.name} • ${VIOLET_PAPILLON_DUMMY.eventDateLabel}`,
      images: [VIOLET_PAPILLON_DUMMY.heroImageSrc],
    },
  };
}

const PRIMARY_SONG_FILENAME = "Risk It All - Bruno Mars.m4a";

const FALLBACK_AUDIO_FILES = [
  PRIMARY_SONG_FILENAME,
  "Beautiful In White - Shane Filan.m4a",
  "Give Me Your Forever - Zack Tabudlo.m4a",
  "Shape Of My Heart - Backstreet Boys.m4a",
  "Thank God I Found You - Budakhel x Kat.m4a",
  "Until I Found You - Stephen Sanchez.m4a",
];

function mapAudioFiles(files: string[]): AudioTrack[] {
  return files
    .sort((a, b) => {
      if (a.toLowerCase() === PRIMARY_SONG_FILENAME.toLowerCase()) return -1;
      if (b.toLowerCase() === PRIMARY_SONG_FILENAME.toLowerCase()) return 1;
      return a.localeCompare(b);
    })
    .map((file) => ({
      title: file.replace(/\.[^.]+$/, ""),
      src: encodeURI(`/assets/audio/${file}`),
    }));
}

async function loadAudioPlaylist(): Promise<AudioTrack[]> {
  try {
    const audioDir = path.join(process.cwd(), "public", "assets", "audio");
    const entries = await readdir(audioDir);
    const audioFiles = entries.filter((f) => /\.(m4a|mp3|ogg|wav)$/i.test(f));
    if (audioFiles.length > 0) {
      return mapAudioFiles(audioFiles);
    }
  } catch {
    // Fallback daftar musik lengkap saat berjalan di lingkungan serverless (mis. Vercel)
  }
  return mapAudioFiles([...FALLBACK_AUDIO_FILES]);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParamsPromise;
}) {
  const sp = await searchParams;
  const rawName = extractGuestParam(sp);
  const [guest, dbWishes, audioTracks] = await Promise.all([
    resolvePublicGuestSafe(rawName),
    loadPublicWishesSafe(),
    loadAudioPlaylist(),
  ]);

  const invitationData = {
    ...VIOLET_PAPILLON_DUMMY,
    initialWishes: dbWishes,
  };

  return (
    <InvitationClientApp
      data={invitationData}
      guest={guest}
      audioTracks={audioTracks}
    />
  );
}
