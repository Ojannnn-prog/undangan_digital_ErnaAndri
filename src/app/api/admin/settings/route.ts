import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { invitationSettings } from "@/db/schema";
import { requireFamilySession } from "@/lib/auth";
import {
  DEFAULT_WA_CAPTION_TEMPLATE,
  WA_TEMPLATE_SETTING_KEY,
} from "@/lib/wa-template";

const updateSettingSchema = z.object({
  waTemplate: z.string().trim().min(10).max(2000),
});

export async function GET() {
  try {
    await requireFamilySession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(invitationSettings)
      .where(eq(invitationSettings.key, WA_TEMPLATE_SETTING_KEY))
      .limit(1);

    return NextResponse.json({
      waTemplate: rows[0]?.value ?? DEFAULT_WA_CAPTION_TEMPLATE,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil pengaturan template." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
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

  const parsed = updateSettingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Template tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    await db
      .insert(invitationSettings)
      .values({
        key: WA_TEMPLATE_SETTING_KEY,
        value: parsed.data.waTemplate,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: invitationSettings.key,
        set: {
          value: parsed.data.waTemplate,
          updatedAt: new Date(),
        },
      });

    return NextResponse.json({ ok: true, waTemplate: parsed.data.waTemplate });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan template WhatsApp." },
      { status: 500 }
    );
  }
}
