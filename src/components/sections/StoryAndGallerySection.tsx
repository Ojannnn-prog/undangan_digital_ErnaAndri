"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import { VioletDivider } from "@/components/motion/FloralOrnaments";
import type { WeddingInvitationData } from "@/types/invitation";

export function StoryAndGallerySection({
  data,
}: {
  data: WeddingInvitationData;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % data.gallery.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + data.gallery.length) % data.gallery.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, data.gallery.length]);

  const activePhoto =
    activeIndex !== null ? data.gallery[activeIndex] ?? null : null;

  return (
    <>
      {/* Photo Gallery + Lightbox */}
      <DioramaFrame
        id="gallery"
        variant="dark"
        showTopCorners
        showBottomCorners
        perchedButterfly={{ position: "bottom-right", palette: "gold-violet" }}
      >
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.3em] text-purple-100/90 uppercase">
            Momen Bahagia
          </p>
          <h2 className="mt-2 font-script-royal text-4xl text-white">
            Galeri Foto
          </h2>
          <VioletDivider />
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3.5">
          {data.gallery.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: "some" }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/35 bg-purple-950/60 text-left shadow-lg cursor-pointer"
            >
              <img
                src={item.src}
                alt={item.alt}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A0926]/85 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
              <div className="absolute right-2.5 top-2.5 rounded-full bg-black/40 p-1.5 text-white/80 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </div>
              <p className="absolute right-3 bottom-2.5 left-3 font-serif-editorial text-xs font-medium text-purple-50">
                {item.caption}
              </p>
            </motion.button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-purple-200/75">
          <VioletButterflySvg size={22} palette="lavender" flapDuration={1.4} />
          <span>Ketuk foto untuk memperbesar</span>
        </div>
      </DioramaFrame>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-md flex-col items-center rounded-3xl border border-white/30 bg-[#2A0E4A] p-3"
            >
              <button
                type="button"
                aria-label="Tutup galeri"
                onClick={() => setActiveIndex(null)}
                className="absolute top-4 right-4 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-purple-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[72vh] w-full rounded-2xl object-contain"
              />

              <div className="mt-3 flex w-full items-center justify-between px-2 pb-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + data.gallery.length) % data.gallery.length
                    )
                  }
                  className="rounded-full border border-purple-300/25 bg-purple-900/60 p-2 text-purple-100 hover:bg-purple-800 cursor-pointer"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <p className="font-serif-editorial text-sm text-white">
                  {activePhoto.caption} ({activeIndex + 1}/{data.gallery.length})
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % data.gallery.length)
                  }
                  className="rounded-full border border-purple-300/25 bg-purple-900/60 p-2 text-purple-100 hover:bg-purple-800 cursor-pointer"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
