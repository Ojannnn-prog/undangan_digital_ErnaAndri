"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";

export type ButterflyPalette = "amethyst" | "lavender" | "gold-violet";

interface VioletButterflySvgProps {
  size?: number;
  palette?: ButterflyPalette;
  flapDuration?: number;
  className?: string;
}

const PALETTES: Record<
  ButterflyPalette,
  { upperTop: string; upperMid: string; upperEdge: string; lower: string; vein: string }
> = {
  amethyst: {
    upperTop: "#FFFFFF",
    upperMid: "#9333EA",
    upperEdge: "#4C1D95",
    lower: "#6D28D9",
    vein: "#F3E8FF",
  },
  lavender: {
    upperTop: "#FFFFFF",
    upperMid: "#C084FC",
    upperEdge: "#5B21B6",
    lower: "#8B5CF6",
    vein: "#FAF5FF",
  },
  "gold-violet": {
    upperTop: "#FFFFFF",
    upperMid: "#A855F7",
    upperEdge: "#4C1D95",
    lower: "#7E22CE",
    vein: "#FFFFFF",
  },
};

export function VioletButterflySvg({
  size = 46,
  palette = "amethyst",
  flapDuration = 0.65,
  className = "",
}: VioletButterflySvgProps) {
  const uid = useId().replace(/:/g, "");
  const colors = PALETTES[palette];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible drop-shadow-[0_4px_12px_rgba(168,85,247,0.55)] ${className}`}
      style={{ perspective: "420px" }}
    >
      <defs>
        <radialGradient id={`wing-${uid}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={colors.upperTop} stopOpacity="0.98" />
          <stop offset="48%" stopColor={colors.upperMid} stopOpacity="0.92" />
          <stop offset="100%" stopColor={colors.upperEdge} stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`lower-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors.upperTop} stopOpacity="0.9" />
          <stop offset="100%" stopColor={colors.lower} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Left Wing Pair */}
      <g
        style={{
          transformOrigin: "60px 58px",
          animation: `wingFlapLeft ${flapDuration}s ease-in-out infinite`,
        }}
      >
        <path
          d="M58 55C45 24 14 14 11 38C8 56 30 68 58 61Z"
          fill={`url(#wing-${uid})`}
          stroke={colors.vein}
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />
        <path
          d="M58 61C38 66 20 88 33 102C44 113 57 90 58 64Z"
          fill={`url(#lower-${uid})`}
          stroke={colors.vein}
          strokeWidth="0.8"
          strokeOpacity="0.6"
        />
        <path
          d="M54 55C40 42 26 36 18 39M54 58C38 56 26 53 19 52M55 66C44 77 38 87 37 94"
          stroke={colors.vein}
          strokeWidth="0.8"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <circle cx="26" cy="39" r="3" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="38" cy="90" r="2.2" fill="#FAF5FF" fillOpacity="0.85" />
      </g>

      {/* Right Wing Pair */}
      <g
        style={{
          transformOrigin: "60px 58px",
          animation: `wingFlapRight ${flapDuration}s ease-in-out infinite`,
        }}
      >
        <path
          d="M62 55C75 24 106 14 109 38C112 56 90 68 62 61Z"
          fill={`url(#wing-${uid})`}
          stroke={colors.vein}
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />
        <path
          d="M62 61C82 66 100 88 87 102C76 113 63 90 62 64Z"
          fill={`url(#lower-${uid})`}
          stroke={colors.vein}
          strokeWidth="0.8"
          strokeOpacity="0.6"
        />
        <path
          d="M66 55C80 42 94 36 102 39M66 58C82 56 94 53 101 52M65 66C76 77 82 87 83 94"
          stroke={colors.vein}
          strokeWidth="0.8"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
        <circle cx="94" cy="39" r="3" fill="#FFFFFF" fillOpacity="0.8" />
        <circle cx="82" cy="90" r="2.2" fill="#FAF5FF" fillOpacity="0.85" />
      </g>

      {/* Body & Antennae */}
      <rect x="58" y="42" width="4" height="34" rx="2" fill="#FFFFFF" />
      <circle cx="60" cy="40" r="2.8" fill={colors.vein} />
      <path
        d="M59 39C55 29 50 24 45 23M61 39C65 29 70 24 75 23"
        stroke={colors.vein}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface FlightSpec {
  id: number;
  size: number;
  palette: ButterflyPalette;
  duration: number;
  delay: number;
  flap: number;
  xPath: string[];
  yPath: string[];
  rotates: number[];
  opacity: number;
}

const AMBIENT_FLIGHTS: FlightSpec[] = [
  {
    id: 1,
    size: 40,
    palette: "lavender",
    duration: 16,
    delay: 0,
    flap: 0.52,
    xPath: ["-12%", "24%", "58%", "108%"],
    yPath: ["74vh", "52vh", "36vh", "18vh"],
    rotates: [24, 15, 32, 18],
    opacity: 0.88,
  },
  {
    id: 2,
    size: 30,
    palette: "amethyst",
    duration: 21,
    delay: 2.5,
    flap: 0.62,
    xPath: ["108%", "70%", "34%", "-14%"],
    yPath: ["24vh", "38vh", "22vh", "46vh"],
    rotates: [-28, -16, -34, -22],
    opacity: 0.72,
  },
  {
    id: 3,
    size: 36,
    palette: "gold-violet",
    duration: 18,
    delay: 5.5,
    flap: 0.48,
    xPath: ["-10%", "32%", "64%", "112%"],
    yPath: ["26vh", "18vh", "44vh", "32vh"],
    rotates: [18, 28, 12, 24],
    opacity: 0.8,
  },
  {
    id: 4,
    size: 24,
    palette: "lavender",
    duration: 24,
    delay: 9,
    flap: 0.7,
    xPath: ["106%", "64%", "26%", "-12%"],
    yPath: ["78vh", "62vh", "72vh", "54vh"],
    rotates: [-20, -32, -14, -24],
    opacity: 0.62,
  },
];

export function ButterflyFlightLayer({ active = true }: { active?: boolean }) {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {AMBIENT_FLIGHTS.map((b) => (
        <motion.div
          key={b.id}
          initial={{ left: b.xPath[0], top: b.yPath[0], opacity: 0, rotate: b.rotates[0] }}
          animate={{
            left: b.xPath,
            top: b.yPath,
            rotate: b.rotates,
            opacity: [0, b.opacity, b.opacity, 0],
          }}
          transition={{
            duration: b.duration,
            delay: b.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute"
        >
          <VioletButterflySvg size={b.size} palette={b.palette} flapDuration={b.flap} />
        </motion.div>
      ))}
    </div>
  );
}

interface BurstSpec {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  size: number;
  palette: ButterflyPalette;
  delay: number;
}

const BURST_ITEMS: BurstSpec[] = [
  { id: 1, dx: -170, dy: -260, rotate: -32, size: 48, palette: "gold-violet", delay: 0 },
  { id: 2, dx: 185, dy: -240, rotate: 28, size: 44, palette: "lavender", delay: 0.06 },
  { id: 3, dx: -110, dy: -330, rotate: -14, size: 36, palette: "amethyst", delay: 0.1 },
  { id: 4, dx: 120, dy: -310, rotate: 22, size: 38, palette: "gold-violet", delay: 0.14 },
  { id: 5, dx: -220, dy: -90, rotate: -48, size: 34, palette: "lavender", delay: 0.08 },
  { id: 6, dx: 220, dy: -110, rotate: 42, size: 34, palette: "amethyst", delay: 0.12 },
  { id: 7, dx: -75, dy: -180, rotate: -18, size: 28, palette: "lavender", delay: 0.18 },
  { id: 8, dx: 80, dy: -195, rotate: 16, size: 30, palette: "gold-violet", delay: 0.2 },
];

export function ButterflyBurst({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {BURST_ITEMS.map((item) => (
        <motion.div
          key={item.id}
          initial={{ x: 0, y: 20, scale: 0.3, opacity: 0, rotate: 0 }}
          animate={{
            x: item.dx,
            y: item.dy,
            scale: [0.4, 1.15, 0.85],
            opacity: [0, 1, 1, 0],
            rotate: item.rotate,
          }}
          transition={{
            duration: 1.9,
            delay: item.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute"
        >
          <VioletButterflySvg
            size={item.size}
            palette={item.palette}
            flapDuration={0.34}
          />
        </motion.div>
      ))}
    </div>
  );
}
