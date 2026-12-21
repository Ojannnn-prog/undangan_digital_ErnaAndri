"use client";

import React from "react";
import { motion } from "framer-motion";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { WisteriaCornerSpray } from "@/components/motion/FloralOrnaments";
import { ParticleField } from "@/components/motion/ParticleField";
import type { WeddingInvitationData } from "@/types/invitation";

interface SplitLayoutProps {
  data: WeddingInvitationData;
  guestName: string;
  children: React.ReactNode;
}

/**
 * Desktop Split-Screen Architecture:
 * - Kiri (fixed, calc(100% - 480px)): Poster Motion Art statis-elegan dengan efek Ken Burns halus & kupu-kupu.
 * - Kanan (480px scrollable di desktop, 100% di mobile): Kanvas utama Living Diorama undangan digital.
 */
export function SplitLayout({ data, guestName, children }: SplitLayoutProps) {
  return (
    <div className="relative min-h-screen w-full bg-[#240B3B]">
      {/* Left Fixed Showcase Panel (Desktop Only) */}
      <aside className="relative hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[calc(100%-480px)] lg:flex-col lg:justify-between lg:overflow-hidden lg:border-r lg:border-white/20">
        {/* Slow Ken Burns hero photo */}
        <motion.img
          src={data.heroImageSrc}
          alt={data.coupleDisplayTitle}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 h-full w-full object-cover opacity-65"
        />

        {/* Deep royal purple gradient & soft white atmospheric highlight */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#240B3B] via-[#4C1D95]/45 to-[#240B3B]/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-white/15 blur-3xl"
        />

        {/* Corner floral & particles */}
        <WisteriaCornerSpray side="left" className="absolute -top-3 -left-3 z-10 w-52 opacity-85" />
        <WisteriaCornerSpray side="right" className="absolute -top-3 -right-3 z-10 w-52 opacity-85" />
        <ParticleField className="absolute inset-0 z-10" />

        {/* Top Monogram Badge */}
        <div className="relative z-20 flex items-center justify-between p-10">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/35 bg-[#2E1052]/75 px-5 py-2 backdrop-blur-md shadow-lg">
            <VioletButterflySvg size={28} palette="gold-violet" flapDuration={1.4} />
            <span className="text-xs font-medium tracking-[0.28em] text-white uppercase">
              {data.themeName}
            </span>
          </div>

          <div className="rounded-full border border-white/60 bg-white/95 px-4 py-1.5 text-xs text-[#4C1D95] shadow-md backdrop-blur-md">
            Kepada: <span className="font-bold text-[#2E104D]">{guestName}</span>
          </div>
        </div>

        {/* Bottom Poster Title */}
        <div className="relative z-20 p-12">
          <p className="text-xs font-medium tracking-[0.35em] text-purple-100/90 uppercase">
            The Wedding Celebration of
          </p>
          <h2 className="mt-3 font-script-royal text-7xl text-white drop-shadow-[0_4px_24px_rgba(36,11,59,0.8)]">
            {data.coupleDisplayTitle}
          </h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="h-[1px] w-14 bg-white/75" />
            <p className="font-serif-editorial text-xl tracking-widest text-purple-50">
              {data.eventDateLabel}
            </p>
          </div>
        </div>
      </aside>

      {/* Right Scrollable Mobile-First Invitation Column */}
      <main className="relative z-10 mx-auto min-h-screen w-full max-w-[480px] bg-[#240B3B] shadow-[0_0_70px_rgba(24,6,48,0.65)] lg:mr-0 lg:ml-auto">
        {children}
      </main>
    </div>
  );
}
