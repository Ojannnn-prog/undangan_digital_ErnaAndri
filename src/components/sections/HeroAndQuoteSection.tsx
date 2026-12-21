"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import {
  BotanicalBottomCluster,
  VioletDivider,
  WisteriaCornerSpray,
} from "@/components/motion/FloralOrnaments";
import type { WeddingInvitationData } from "@/types/invitation";

interface HeroAndQuoteSectionProps {
  data: WeddingInvitationData;
  guestName: string;
}

export function HeroAndQuoteSection({ data, guestName }: HeroAndQuoteSectionProps) {
  return (
    <>
      {/* Hero Diorama Section */}
      <section
        id="home"
        className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-[#240B3B] px-5 pt-10 pb-24 text-center"
      >
        {/* Background Photo + Purple Blend */}
        <div className="absolute inset-0">
          <motion.img
            src={data.heroImageSrc}
            alt={data.coupleDisplayTitle}
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, ease: "easeOut" }}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#240B3B]/90 via-[#4C1D95]/45 to-[#2E1052]" />
        </div>

        {/* Swaying Floral Corners */}
        <WisteriaCornerSpray side="left" className="absolute -top-2 -left-2 z-10 w-32" />
        <WisteriaCornerSpray side="right" className="absolute -top-2 -right-2 z-10 w-32" />
        <BotanicalBottomCluster side="left" className="absolute -bottom-2 -left-2 z-10 w-28 opacity-80" />
        <BotanicalBottomCluster side="right" className="absolute -bottom-2 -right-2 z-10 w-28 opacity-80" />

        {/* Top Heading */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative z-20 mt-1"
        >
          <p className="text-[11px] font-semibold tracking-[0.35em] text-purple-100/90 uppercase">
            Undangan Pernikahan
          </p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/95 px-4 py-1 text-xs text-[#4C1D95] shadow-md backdrop-blur-md">
            <span>Untuk:</span>
            <span className="font-bold text-[#2E104D]">{guestName}</span>
          </div>
        </motion.div>

        {/* Center Arched Photo Frame + Perched Butterfly */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.35 }}
          className="relative z-20 my-2"
        >
          <div className="relative mx-auto h-56 w-44 sm:h-60 sm:w-48 rounded-t-full rounded-b-3xl border-2 border-white/75 bg-white/15 p-2 shadow-[0_0_50px_rgba(255,255,255,0.28)] backdrop-blur-sm">
            <img
              src={data.heroImageSrc}
              alt={data.coupleDisplayTitle}
              className="h-full w-full rounded-t-full rounded-b-2xl object-cover"
            />
            {/* Perched butterfly on frame */}
            <div className="absolute -top-4 -right-4 rotate-[14deg] animate-float-gentle">
              <VioletButterflySvg size={48} palette="gold-violet" flapDuration={1.4} />
            </div>
            <div className="absolute -bottom-3 -left-4 -rotate-[22deg]">
              <VioletButterflySvg size={34} palette="lavender" flapDuration={1.9} />
            </div>
          </div>
        </motion.div>

        {/* Bottom Title & Scroll Cue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5 }}
          className="relative z-20 flex flex-col items-center"
        >
          <h1 className="font-script-royal text-5xl text-white drop-shadow-[0_2px_18px_rgba(255,255,255,0.35)]">
            {data.coupleDisplayTitle}
          </h1>
          <p className="mt-2 font-serif-editorial text-lg tracking-[0.18em] text-purple-100">
            {data.eventDateLabel}
          </p>

          <a
            href="#quote"
            className="mt-3 inline-flex flex-col items-center gap-1 text-[11px] tracking-[0.25em] text-purple-100/85 uppercase transition-colors hover:text-white"
          >
            <span>Gulir Kebawah</span>
            <ChevronDown className="h-4 w-4 animate-bounce" />
          </a>
        </motion.div>
      </section>

      {/* Quote Diorama Section (Aksen Latar Putih Elegan) */}
      <DioramaFrame
        id="quote"
        variant="light"
        showTopCorners
        showBottomCorners
        perchedButterfly={{ position: "top-right", palette: "amethyst" }}
      >
        <div className="glass-violet rounded-3xl px-6 py-8 text-center text-white shadow-2xl">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-purple-200 bg-white font-serif-editorial text-lg font-bold text-[#4C1D95] shadow-md">
            {data.monogramInitials[0]}&amp;{data.monogramInitials[1]}
          </div>

          {data.quote.arabic && (
            <p
              dir="rtl"
              className="mb-4 font-serif-editorial text-xl leading-loose text-white"
            >
              {data.quote.arabic}
            </p>
          )}

          <VioletDivider tone="on-dark" />

          <p className="mt-3 text-sm leading-relaxed text-purple-100/95 italic">
            &ldquo;{data.quote.text}&rdquo;
          </p>
          <p className="mt-3 text-xs font-bold tracking-[0.2em] text-white uppercase">
            {data.quote.source}
          </p>
        </div>
      </DioramaFrame>
    </>
  );
}
