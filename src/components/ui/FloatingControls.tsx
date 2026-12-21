"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronsDown,
  Disc3,
  Gift,
  Heart,
  Home,
  MessageCircleHeart,
  Pause,
  Play,
  SkipForward,
  Square,
} from "lucide-react";

interface FloatingControlsProps {
  isAudioPlaying: boolean;
  currentTrackTitle: string;
  hasNextTrack: boolean;
  onToggleAudio: () => void;
  onStopAudio: () => void;
  onNextTrack: () => void;
}

const NAV_ITEMS = [
  { href: "#home", label: "Home", Icon: Home },
  { href: "#bride", label: "Mempelai", Icon: Heart },
  { href: "#schedule", label: "Acara", Icon: Calendar },
  { href: "#gift", label: "Kado", Icon: Gift },
  { href: "#wish", label: "Ucapan", Icon: MessageCircleHeart },
];

export function FloatingControls({
  isAudioPlaying,
  currentTrackTitle,
  hasNextTrack,
  onToggleAudio,
  onStopAudio,
  onNextTrack,
}: FloatingControlsProps) {
  const [musicExpanded, setMusicExpanded] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);
  const pauseUntilRef = useRef<number>(0);

  // Smooth auto-scroll engine with sub-pixel accumulator & instant scrollBy
  // (bypasses CSS `scroll-behavior: smooth` which otherwise cancels rAF scroll steps)
  useEffect(() => {
    if (!autoScroll) return;

    let rafId = 0;
    let lastTime = performance.now();
    let carryPx = 0;
    const SPEED_PX_PER_SEC = 48;

    const pauseBriefly = () => {
      pauseUntilRef.current = Date.now() + 1800;
    };

    window.addEventListener("wheel", pauseBriefly, { passive: true });
    window.addEventListener("touchstart", pauseBriefly, { passive: true });

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const activeEl = document.activeElement;
      const isTyping =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement;

      if (!isTyping && Date.now() >= pauseUntilRef.current) {
        const docHeight = Math.max(
          document.body.scrollHeight,
          document.documentElement.scrollHeight
        );
        if (window.innerHeight + window.scrollY >= docHeight - 4) {
          setAutoScroll(false);
          return;
        }
        carryPx += SPEED_PX_PER_SEC * dt;
        const wholePx = Math.floor(carryPx);
        if (wholePx >= 1) {
          carryPx -= wholePx;
          window.scrollBy({ top: wholePx, behavior: "instant" as ScrollBehavior });
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", pauseBriefly);
      window.removeEventListener("touchstart", pauseBriefly);
    };
  }, [autoScroll]);

  return (
    <>
      {/* Top-Right Collapsible Music Player & Auto-Scroll Controls */}
      <div className="fixed top-4 right-4 z-40 flex flex-col items-end gap-2">
        <motion.div
          layout
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center overflow-hidden rounded-full border border-white/45 bg-[#2E1052]/90 p-1 text-white shadow-xl backdrop-blur-md"
        >
          <AnimatePresence initial={false}>
            {musicExpanded && (
              <motion.div
                key="music-actions"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="flex items-center gap-0.5 overflow-hidden pr-1"
              >
                <button
                  type="button"
                  onClick={onToggleAudio}
                  title={isAudioPlaying ? "Jeda Musik" : "Putar Musik"}
                  aria-label={isAudioPlaying ? "Jeda Musik" : "Putar Musik"}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/20 cursor-pointer"
                >
                  {isAudioPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[1px]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onStopAudio}
                  title="Stop Musik"
                  aria-label="Stop Musik"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-purple-100 transition hover:bg-white/20 hover:text-white cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" />
                </button>

                {hasNextTrack && (
                  <button
                    type="button"
                    onClick={onNextTrack}
                    title="Musik Selanjutnya"
                    aria-label="Musik Selanjutnya"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/20 cursor-pointer"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Disc Toggle Button (Click to Expand / Collapse) */}
          <button
            type="button"
            onClick={() => setMusicExpanded((prev) => !prev)}
            title={
              musicExpanded
                ? "Kecilkan Kontrol Musik"
                : "Buka Kontrol Musik (Play/Jeda/Stop/Next)"
            }
            aria-label={
              musicExpanded ? "Tutup Kontrol Musik" : "Buka Kontrol Musik"
            }
            aria-expanded={musicExpanded}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#4C1D95] shadow transition hover:scale-105 cursor-pointer"
          >
            <Disc3
              className={`h-4 w-4 ${isAudioPlaying ? "animate-disc-spin" : ""}`}
            />
          </button>
        </motion.div>

        {/* Active Track Badge (Shown Only When Expanded) */}
        <AnimatePresence>
          {musicExpanded && (
            <motion.div
              key="track-title"
              initial={{ opacity: 0, y: -4, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              aria-live="polite"
              className="max-w-[210px] truncate rounded-full border border-purple-200/70 bg-white/95 px-3 py-1 text-[10px] font-semibold text-[#4C1D95] shadow-md backdrop-blur-sm"
            >
              ♪ {currentTrackTitle}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact Auto-Scroll Button */}
        <button
          type="button"
          onClick={() => setAutoScroll((v) => !v)}
          title={autoScroll ? "Matikan Auto-Scroll" : "Aktifkan Auto-Scroll"}
          aria-label="Toggle Auto-Scroll"
          className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition hover:scale-105 cursor-pointer ${
            autoScroll
              ? "border-white bg-white text-[#4C1D95]"
              : "border-white/40 bg-[#311059]/90 text-white"
          }`}
        >
          {autoScroll ? (
            <Pause className="h-4 w-4" />
          ) : (
            <ChevronsDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Bottom Floating Navigation Dock */}
      <nav
        aria-label="Navigasi Undangan"
        className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/30 bg-[#240B3B]/90 px-2.5 py-1.5 shadow-[0_12px_36px_rgba(24,6,48,0.6)] backdrop-blur-xl lg:left-[calc(100%-240px)]"
      >
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <a
            key={href}
            href={href}
            className="flex flex-col items-center gap-0.5 rounded-full px-2.5 py-1 text-purple-100/85 transition hover:bg-white/15 hover:text-white"
          >
            <Icon className="h-4 w-4" />
            <span className="text-[9px] font-medium">{label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
