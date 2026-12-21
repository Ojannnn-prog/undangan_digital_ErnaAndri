"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ButterflyBurst, VioletButterflySvg } from "./ButterflyFlight";
import { BotanicalBottomCluster, WisteriaCornerSpray } from "./FloralOrnaments";
import { ParticleField } from "./ParticleField";

interface GateOverlayProps {
  coupleTitle: string;
  eventDateLabel: string;
  guestName: string;
  heroImageSrc: string;
  onOpen: () => void;
}

/**
 * Opening Cover Gate dengan efek Pintu Gerbang 3D membuka + Butterfly Burst.
 * Mengunci scroll halaman sebelum tamu menekan tombol "Buka Undangan".
 */
export function GateOverlay({
  coupleTitle,
  eventDateLabel,
  guestName,
  heroImageSrc,
  onOpen,
}: GateOverlayProps) {
  const [stage, setStage] = useState<"closed" | "opening" | "gone">("closed");

  useEffect(() => {
    if (stage === "closed") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [stage]);

  const handleOpen = () => {
    if (stage !== "closed") return;
    setStage("opening");
    onOpen();
    window.setTimeout(() => {
      setStage("gone");
    }, 1350);
  };

  if (stage === "gone") {
    return <ButterflyBurst show={false} />;
  }

  const isOpening = stage === "opening";

  return (
    <>
      <ButterflyBurst show={isOpening} />
      <AnimatePresence>
        <motion.div
          key="gate-overlay"
          initial={{ opacity: 1 }}
          animate={{ opacity: isOpening ? 0 : 1 }}
          transition={{ duration: 0.7, delay: isOpening ? 0.65 : 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#240B3B] perspective-1200"
        >
          {/* Left 3D Wing Door */}
          <motion.div
            initial={{ rotateY: 0 }}
            animate={isOpening ? { rotateY: -108, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
            transition={{ duration: 1.05, ease: [0.65, 0, 0.35, 1] }}
            style={{ transformOrigin: "left center" }}
            className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-white/30 bg-[#2E1052]"
          >
            <img
              src={heroImageSrc}
              alt=""
              className="h-full w-[200%] max-w-none object-cover object-left opacity-30 blur-[2px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#240B3B]/90 via-[#4C1D95]/65 to-[#2E1052]/80" />
            <WisteriaCornerSpray side="left" className="absolute -top-2 -left-2 w-36 sm:w-48" />
            <BotanicalBottomCluster side="left" className="absolute -bottom-2 -left-2 w-36 sm:w-44" />
          </motion.div>

          {/* Right 3D Wing Door */}
          <motion.div
            initial={{ rotateY: 0 }}
            animate={isOpening ? { rotateY: 108, opacity: 0.2 } : { rotateY: 0, opacity: 1 }}
            transition={{ duration: 1.05, ease: [0.65, 0, 0.35, 1] }}
            style={{ transformOrigin: "right center" }}
            className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-white/30 bg-[#2E1052]"
          >
            <img
              src={heroImageSrc}
              alt=""
              className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover object-right opacity-30 blur-[2px]"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#240B3B]/90 via-[#4C1D95]/65 to-[#2E1052]/80" />
            <WisteriaCornerSpray side="right" className="absolute -top-2 -right-2 w-36 sm:w-48" />
            <BotanicalBottomCluster side="right" className="absolute -bottom-2 -right-2 w-36 sm:w-44" />
          </motion.div>

          {/* Ambient Particles on Gate */}
          <ParticleField className="absolute inset-0 z-10" />

          {/* Center Invitation Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={
              isOpening
                ? { opacity: 0, scale: 1.12, y: -24 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative z-20 mx-4 flex w-full max-w-md flex-col items-center rounded-[2.25rem] border border-white/35 bg-[#311059]/85 px-6 py-10 text-center shadow-[0_25px_70px_rgba(24,6,48,0.65)] backdrop-blur-xl"
          >
            {/* Floating centerpiece butterfly */}
            <div className="mb-3 animate-float-gentle">
              <VioletButterflySvg size={64} palette="gold-violet" flapDuration={0.9} />
            </div>

            <p className="text-[11px] font-medium tracking-[0.35em] text-purple-100/85 uppercase">
              The Wedding Invitation
            </p>

            <h1 className="mt-3 font-script-royal text-5xl text-white drop-shadow-[0_2px_18px_rgba(255,255,255,0.3)] sm:text-6xl">
              {coupleTitle}
            </h1>

            <p className="mt-2 font-serif-editorial text-base tracking-widest text-purple-100">
              {eventDateLabel}
            </p>

            {/* Portrait thumbnail arch */}
            <div className="my-6 h-36 w-28 overflow-hidden rounded-t-full rounded-b-2xl border-2 border-white/65 p-1 shadow-[0_0_28px_rgba(255,255,255,0.28)]">
              <img
                src={heroImageSrc}
                alt={coupleTitle}
                className="h-full w-full rounded-t-full rounded-b-xl object-cover"
              />
            </div>

            {/* Dynamic Guest Name Box (Crisp White Contrast) */}
            <div className="w-full rounded-2xl border border-purple-200 bg-white/95 px-4 py-3 shadow-md">
              <p className="text-[11px] tracking-wider text-[#6D28D9] uppercase font-medium">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="mt-1 font-serif-editorial text-xl font-bold text-[#2E104D]">
                {guestName}
              </p>
            </div>

            {/* Open Invitation CTA */}
            <button
              type="button"
              onClick={handleOpen}
              className="group relative mt-6 inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-white/60 bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#6D28D9] px-8 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_10px_30px_rgba(124,58,237,0.55)] transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{ animation: "shimmerButton 2.8s infinite" }}
              />
              <span>Buka Undangan</span>
            </button>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
