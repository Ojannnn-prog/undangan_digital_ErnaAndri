"use client";

import React from "react";
import { motion } from "framer-motion";

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  driftY: number;
  driftX: number;
  isGold: boolean;
}

const PARTICLES: Particle[] = [
  { id: 1, left: "12%", top: "18%", size: 4, duration: 7, delay: 0, driftY: -45, driftX: 18, isGold: true },
  { id: 2, left: "28%", top: "64%", size: 3, duration: 9, delay: 1.2, driftY: -60, driftX: -22, isGold: false },
  { id: 3, left: "44%", top: "32%", size: 5, duration: 8, delay: 0.6, driftY: -38, driftX: 15, isGold: true },
  { id: 4, left: "68%", top: "24%", size: 3.5, duration: 10, delay: 2.1, driftY: -55, driftX: -18, isGold: false },
  { id: 5, left: "84%", top: "52%", size: 4.5, duration: 7.5, delay: 0.9, driftY: -48, driftX: 12, isGold: true },
  { id: 6, left: "20%", top: "82%", size: 4, duration: 11, delay: 1.8, driftY: -70, driftX: 24, isGold: false },
  { id: 7, left: "56%", top: "76%", size: 3, duration: 8.5, delay: 2.6, driftY: -50, driftX: -14, isGold: true },
  { id: 8, left: "78%", top: "86%", size: 4, duration: 9.5, delay: 0.4, driftY: -62, driftX: -20, isGold: false },
  { id: 9, left: "36%", top: "48%", size: 2.5, duration: 6.5, delay: 3.1, driftY: -35, driftX: 16, isGold: true },
  { id: 10, left: "90%", top: "20%", size: 3, duration: 8.8, delay: 1.4, driftY: -42, driftX: -12, isGold: false },
  { id: 11, left: "8%", top: "45%", size: 3.5, duration: 9.2, delay: 2.8, driftY: -54, driftX: 20, isGold: false },
  { id: 12, left: "62%", top: "12%", size: 4, duration: 7.8, delay: 1.1, driftY: -40, driftX: -15, isGold: true },
];

export function ParticleField({ className = "fixed inset-0 z-10" }: { className?: string }) {
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          initial={{ opacity: 0.15, scale: 0.8 }}
          animate={{
            y: [0, p.driftY, 0],
            x: [0, p.driftX, 0],
            opacity: [0.15, 0.85, 0.2],
            scale: [0.8, 1.35, 0.85],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full ${
            p.isGold
              ? "bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.75)]"
              : "bg-purple-200 shadow-[0_0_12px_3px_rgba(216,180,254,0.7)]"
          }`}
        />
      ))}
    </div>
  );
}
