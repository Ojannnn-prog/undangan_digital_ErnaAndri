"use client";

import React from "react";

interface CornerProps {
  side?: "left" | "right";
  className?: string;
}

/**
 * Rangkaian bunga wisteria & anggrek ungu untuk sudut atas diorama.
 * Menggunakan transform-origin di pangkal sudut agar goyangannya alami seperti tertiup angin.
 */
export function WisteriaCornerSpray({ side = "left", className = "" }: CornerProps) {
  const isRight = side === "right";
  const animClass = isRight ? "animate-sway-right-slow" : "animate-sway-left-slow";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${animClass} ${className}`}
      style={{
        transformOrigin: isRight ? "100% 0%" : "0% 0%",
      }}
    >
      <svg
        width="170"
        height="170"
        viewBox="0 0 180 180"
        fill="none"
        className={isRight ? "-scale-x-100" : ""}
      >
        <defs>
          <linearGradient id={`wisteria-${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3E8FF" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id={`leaf-${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4C1D95" />
            <stop offset="100%" stopColor="#1E0B2B" />
          </linearGradient>
        </defs>

        {/* Leaves */}
        <path
          d="M-6 4C40 12 72 34 95 62C65 56 32 45 4 22Z"
          fill={`url(#leaf-${side})`}
          opacity="0.92"
        />
        <path
          d="M8 -6C20 42 16 82 6 122C24 96 38 58 32 10Z"
          fill={`url(#leaf-${side})`}
          opacity="0.85"
        />
        <path
          d="M28 10C68 18 110 20 144 38C105 42 66 36 32 22Z"
          fill="#5B21B6"
          opacity="0.72"
        />

        {/* Cascading Wisteria Petals */}
        <g opacity="0.95">
          <ellipse cx="32" cy="48" rx="11" ry="15" fill={`url(#wisteria-${side})`} />
          <ellipse cx="42" cy="68" rx="10" ry="13" fill="#A855F7" />
          <ellipse cx="36" cy="88" rx="8" ry="11" fill="#C084FC" />
          <ellipse cx="40" cy="106" rx="6" ry="9" fill="#E9D5FF" />

          <ellipse cx="72" cy="36" rx="10" ry="13" fill={`url(#wisteria-${side})`} />
          <ellipse cx="78" cy="54" rx="8" ry="11" fill="#C084FC" />
          <ellipse cx="76" cy="70" rx="6" ry="8" fill="#E9D5FF" />

          <ellipse cx="108" cy="24" rx="9" ry="11" fill="#9333EA" />
          <ellipse cx="114" cy="40" rx="7" ry="9" fill="#D8B4FE" />
        </g>

        {/* Main Orchid / Rose Focal Blossom */}
        <g transform="translate(18, 18)">
          <circle cx="14" cy="14" r="18" fill="#7C3AED" opacity="0.95" />
          <circle cx="8" cy="8" r="11" fill="#C084FC" opacity="0.9" />
          <circle cx="20" cy="10" r="10" fill="#D8B4FE" opacity="0.88" />
          <circle cx="14" cy="20" r="10" fill="#A855F7" opacity="0.92" />
          <circle cx="14" cy="14" r="4.5" fill="#FFFFFF" />
        </g>

        {/* Pearl dust dots */}
        <circle cx="90" cy="64" r="2.2" fill="#FFFFFF" opacity="0.9" />
        <circle cx="52" cy="120" r="1.8" fill="#FAF5FF" opacity="0.85" />
        <circle cx="128" cy="48" r="2" fill="#E9D5FF" opacity="0.85" />
      </svg>
    </div>
  );
}

/**
 * Klaster bunga lavender & mawar ungu untuk sudut bawah diorama.
 */
export function BotanicalBottomCluster({ side = "left", className = "" }: CornerProps) {
  const isRight = side === "right";
  const animClass = isRight ? "animate-sway-fast" : "animate-sway-right-slow";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${animClass} ${className}`}
      style={{
        transformOrigin: isRight ? "100% 100%" : "0% 100%",
      }}
    >
      <svg
        width="160"
        height="130"
        viewBox="0 0 160 130"
        fill="none"
        className={isRight ? "-scale-x-100" : ""}
      >
        <path
          d="M-5 130C12 80 34 45 64 24C48 64 42 96 36 130Z"
          fill="#3B0764"
          opacity="0.9"
        />
        <path
          d="M15 130C44 92 78 66 120 60C90 92 64 110 48 130Z"
          fill="#4C1D95"
          opacity="0.82"
        />
        {/* Lavender stalks */}
        <g stroke="#C4B5FD" strokeWidth="1.5" opacity="0.9">
          <path d="M22 128L46 38" />
          <path d="M40 128L78 52" />
          <path d="M58 128L102 74" />
        </g>
        <g fill="#A855F7">
          <circle cx="46" cy="36" r="5" fill="#E9D5FF" />
          <circle cx="43" cy="48" r="5.5" fill="#C084FC" />
          <circle cx="40" cy="60" r="6" />
          <circle cx="78" cy="52" r="5" fill="#E9D5FF" />
          <circle cx="72" cy="64" r="5.5" fill="#C084FC" />
          <circle cx="102" cy="74" r="5" fill="#D8B4FE" />
        </g>
        {/* Foreground purple rose */}
        <circle cx="26" cy="108" r="20" fill="#6D28D9" />
        <circle cx="22" cy="104" r="13" fill="#A855F7" />
        <circle cx="30" cy="112" r="11" fill="#C084FC" />
        <circle cx="24" cy="107" r="4" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

/**
 * Divider elegan berbentuk kupu-kupu & garis emas tipis antar section.
 */
export function VioletDivider({
  className = "",
  tone = "on-dark",
}: {
  className?: string;
  tone?: "on-dark" | "on-light";
}) {
  const isLight = tone === "on-light";
  return (
    <div className={`flex items-center justify-center gap-3 py-2 ${className}`} aria-hidden="true">
      <span
        className={`h-[1px] w-16 ${
          isLight
            ? "bg-gradient-to-r from-transparent via-purple-300 to-[#6D28D9]"
            : "bg-gradient-to-r from-transparent via-purple-200/70 to-white/90"
        }`}
      />
      <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
        <path
          d="M12 10C9 3 2 2 2 8C2 12 7 14 12 12C17 14 22 12 22 8C22 2 15 3 12 10Z"
          fill={isLight ? "#6D28D9" : "#FFFFFF"}
          fillOpacity="0.92"
        />
        <path
          d="M12 12C8 14 6 18 9 19C11 19 12 16 12 12C12 16 13 19 15 19C18 18 16 14 12 12Z"
          fill={isLight ? "#A855F7" : "#C084FC"}
        />
        <circle cx="12" cy="9" r="1.4" fill={isLight ? "#FFFFFF" : "#5B21B6"} />
      </svg>
      <span
        className={`h-[1px] w-16 ${
          isLight
            ? "bg-gradient-to-l from-transparent via-purple-300 to-[#6D28D9]"
            : "bg-gradient-to-l from-transparent via-purple-200/70 to-white/90"
        }`}
      />
    </div>
  );
}
