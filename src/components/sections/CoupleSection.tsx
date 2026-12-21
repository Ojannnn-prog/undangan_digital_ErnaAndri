"use client";

import React from "react";
import { motion } from "framer-motion";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import { VioletDivider } from "@/components/motion/FloralOrnaments";
import type { CouplePerson, WeddingInvitationData } from "@/types/invitation";

function PersonCard({
  person,
  direction,
}: {
  person: CouplePerson;
  direction: "left" | "right";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: direction === "left" ? -24 : 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false, amount: "some" }}
      transition={{ duration: 0.75, ease: "easeOut" }}
      className="glass-white-violet relative flex flex-col items-center rounded-3xl px-5 py-7 text-center text-[#2E104D]"
    >
      <div className="relative mb-5 h-52 w-40 rounded-t-full rounded-b-2xl border-2 border-purple-300/80 bg-purple-50 p-1.5 shadow-[0_10px_28px_rgba(91,33,182,0.2)]">
        <img
          src={person.portraitSrc}
          alt={person.fullName}
          className="h-full w-full rounded-t-full rounded-b-xl object-cover"
        />
        <div
          className={`absolute -bottom-3 ${
            direction === "left" ? "-right-3 rotate-12" : "-left-3 -rotate-12"
          }`}
        >
          <VioletButterflySvg size={32} palette="amethyst" flapDuration={1.6} />
        </div>
      </div>

      <span className="rounded-full border border-purple-200 bg-purple-100/80 px-3 py-0.5 text-[10px] font-semibold tracking-[0.22em] text-[#5B21B6] uppercase">
        {person.titlePrefix}
      </span>

      <h3 className="mt-3 font-script-royal text-4xl text-[#4C1D95]">
        {person.shortName}
      </h3>
      <p className="mt-1 font-serif-editorial text-lg font-bold text-[#240B3B]">
        {person.fullName}
      </p>

      <p className="mt-3 text-xs text-[#6D28D9]/85">{person.childOrder}</p>
      <p className="mt-0.5 text-sm font-semibold text-[#2E104D]">{person.parents}</p>

      <a
        href={person.instagramUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-4 py-1.5 text-xs font-medium text-white shadow-sm transition hover:brightness-110"
      >
        <InstagramIcon className="h-3.5 w-3.5 text-white" />
        <span>{person.instagramHandle}</span>
      </a>
    </motion.div>
  );
}

export function CoupleSection({ data }: { data: WeddingInvitationData }) {
  return (
    <DioramaFrame
      id="bride"
      variant="dark"
      showTopCorners
      showBottomCorners
      perchedButterfly={{ position: "top-left", palette: "gold-violet" }}
    >
      <div className="text-center">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-purple-100/90 uppercase">
          Mempelai Berbahagia
        </p>
        <h2 className="mt-2 font-script-royal text-4xl text-white">
          {data.coupleDisplayTitle}
        </h2>
        <VioletDivider />
        <p className="mt-2 text-xs leading-relaxed text-purple-100/90">
          {data.openingPrayer}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        <PersonCard person={data.bride} direction="left" />

        <div className="flex items-center justify-center">
          <span className="font-script-royal text-4xl text-white">&amp;</span>
        </div>

        <PersonCard person={data.groom} direction="right" />
      </div>
    </DioramaFrame>
  );
}
