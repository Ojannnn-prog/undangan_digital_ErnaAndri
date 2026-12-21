import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginFormClient } from "@/components/admin/LoginFormClient";
import { WisteriaCornerSpray } from "@/components/motion/FloralOrnaments";
import { ParticleField } from "@/components/motion/ParticleField";
import { getFamilySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal Keluarga — Erna & Andri",
  description: "Akses internal khusus mempelai & keluarga.",
  openGraph: {
    title: "Portal Keluarga — Erna & Andri",
    description: "Akses internal khusus mempelai & keluarga.",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const session = await getFamilySession();
  if (session) {
    redirect("/keluarga");
  }

  const sp = await searchParams;
  const rawNext = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const safeNext =
    rawNext && rawNext.startsWith("/keluarga") ? rawNext : "/keluarga";

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#240B3B] via-[#3B1266] to-[#240B3B] px-4 py-8">
      <WisteriaCornerSpray side="left" className="absolute -top-3 -left-3 w-48 opacity-80" />
      <WisteriaCornerSpray side="right" className="absolute -top-3 -right-3 w-48 opacity-80" />
      <ParticleField className="absolute inset-0 z-0" />
      <div className="relative z-10 flex w-full justify-center">
        <LoginFormClient nextPath={safeNext} />
      </div>
    </main>
  );
}
