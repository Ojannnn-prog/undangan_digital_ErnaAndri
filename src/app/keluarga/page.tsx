import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FamilyDashboardClient } from "@/components/admin/FamilyDashboardClient";
import { getDb } from "@/db";
import { guests, invitationSettings, rsvpWishes } from "@/db/schema";
import { getFamilySession } from "@/lib/auth";
import {
  DEFAULT_WA_CAPTION_TEMPLATE,
  WA_TEMPLATE_SETTING_KEY,
} from "@/lib/wa-template";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Mempelai & Keluarga — Erna & Andri",
  description: "Portal pengelolaan tamu undangan & statistik internal.",
  openGraph: {
    title: "Dashboard Mempelai & Keluarga — Erna & Andri",
    description: "Portal pengelolaan tamu undangan & statistik internal.",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function KeluargaDashboardPage() {
  const session = await getFamilySession();
  if (!session) {
    redirect("/login?next=/keluarga");
  }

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

  const fallbackSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <FamilyDashboardClient
      operator={session.operator}
      initialGuests={guestRows}
      initialWishes={wishRows}
      initialWaTemplate={settingRows[0]?.value ?? DEFAULT_WA_CAPTION_TEMPLATE}
      fallbackSiteUrl={fallbackSiteUrl}
    />
  );
}
