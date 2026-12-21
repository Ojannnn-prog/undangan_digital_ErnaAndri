"use client";

import React from "react";
import { motion } from "framer-motion";
import { VioletButterflySvg, type ButterflyPalette } from "./ButterflyFlight";
import { BotanicalBottomCluster, WisteriaCornerSpray } from "./FloralOrnaments";

interface DioramaFrameProps {
  id?: string;
  children: React.ReactNode;
  variant?: "dark" | "royal" | "orchid" | "light";
  showTopCorners?: boolean;
  showBottomCorners?: boolean;
  perchedButterfly?: {
    position: "top-left" | "top-right" | "bottom-right";
    palette?: ButterflyPalette;
  };
  className?: string;
}

const BG_VARIANTS = {
  dark: "bg-gradient-to-b from-[#230B3E] via-[#351159] to-[#230B3E] text-purple-50",
  royal: "bg-gradient-to-b from-[#3B1266] via-[#531B8C] to-[#2E1052] text-purple-50",
  orchid: "bg-gradient-to-b from-[#441578] via-[#5E21A4] to-[#34105D] text-purple-50",
  light: "bg-gradient-to-b from-white via-[#FAF5FF] to-[#F3E8FF] text-[#2E104D]",
};

/**
 * Pembungkus Diorama 2.5D per section.
 * Setiap kali tamu scroll masuk, ornamen sudut mekar dengan halus (replayable scroll choreography).
 */
export function DioramaFrame({
  id,
  children,
  variant = "dark",
  showTopCorners = true,
  showBottomCorners = false,
  perchedButterfly,
  className = "",
}: DioramaFrameProps) {
  return (
    <section
      id={id}
      className={`relative overflow-hidden px-5 py-16 sm:px-7 ${BG_VARIANTS[variant]} ${className}`}
    >
      {/* Subtle radial white & violet aura behind content */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-80 w-80 rounded-full blur-3xl animate-pulse-aura ${
          variant === "light" ? "bg-purple-300/35" : "bg-white/15"
        }`}
      />

      {/* Top floral layers */}
      {showTopCorners && (
        <>
          <motion.div
            initial={{ opacity: 0, x: -24, y: -24 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="pointer-events-none absolute -top-2 -left-2 z-10 opacity-90"
          >
            <WisteriaCornerSpray side="left" className="w-28 sm:w-36" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24, y: -24 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.85, ease: "easeOut", delay: 0.1 }}
            className="pointer-events-none absolute -top-2 -right-2 z-10 opacity-90"
          >
            <WisteriaCornerSpray side="right" className="w-28 sm:w-36" />
          </motion.div>
        </>
      )}

      {/* Bottom floral layers */}
      {showBottomCorners && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="pointer-events-none absolute -bottom-2 -left-2 z-10 opacity-85"
          >
            <BotanicalBottomCluster side="left" className="w-28 sm:w-32" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.85, ease: "easeOut", delay: 0.1 }}
            className="pointer-events-none absolute -bottom-2 -right-2 z-10 opacity-85"
          >
            <BotanicalBottomCluster side="right" className="w-28 sm:w-32" />
          </motion.div>
        </>
      )}

      {/* Perched animated butterfly */}
      {perchedButterfly && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: "some" }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className={`pointer-events-none absolute z-20 ${
            perchedButterfly.position === "top-left"
              ? "top-14 left-6 rotate-[-18deg]"
              : perchedButterfly.position === "top-right"
                ? "top-14 right-6 rotate-[16deg]"
                : "bottom-12 right-6 rotate-[-12deg]"
          }`}
        >
          <VioletButterflySvg
            size={38}
            palette={perchedButterfly.palette ?? "gold-violet"}
            flapDuration={1.9}
          />
        </motion.div>
      )}

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: "some" }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20"
      >
        {children}
      </motion.div>
    </section>
  );
}
