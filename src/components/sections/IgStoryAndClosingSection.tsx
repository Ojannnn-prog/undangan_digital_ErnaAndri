"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download } from "lucide-react";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import { VioletDivider } from "@/components/motion/FloralOrnaments";
import type { WeddingInvitationData } from "@/types/invitation";

export function IgStoryAndClosingSection({
  data,
}: {
  data: WeddingInvitationData;
}) {
  const captureRef = useRef<HTMLDivElement>(null);
  const [storyWish, setStoryWish] = useState(
    `Selamat menempuh hidup baru ${data.coupleDisplayTitle}! Semoga bahagia selalu.`
  );
  const [downloading, setDownloading] = useState(false);

  const handleDownloadStory = async () => {
    if (!captureRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(captureRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `ig-story-${data.slug}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback ignored if canvas blocked
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      {/* Instagram Story Template Generator (Aksen Latar Putih Elegan) */}
      <DioramaFrame
        id="ig-story"
        variant="light"
        showTopCorners
        perchedButterfly={{ position: "top-right", palette: "amethyst" }}
      >
        <div className="text-center">
          <div className="mx-auto mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#5B21B6] to-[#7C3AED] text-white shadow-md">
            <InstagramIcon className="h-5 w-5" />
          </div>
          <h2 className="font-script-royal text-4xl text-[#4C1D95]">
            Instagram Story
          </h2>
          <p className="mt-1.5 text-xs text-[#3B0764]/85">
            Tulis ucapan singkat lalu unduh kartu template 9:16 untuk dibagikan di
            Instagram Story Anda!
          </p>
        </div>

        {/* Live 9:16 Story Preview Card (also the html-to-image capture target) */}
        <div className="mt-6 flex justify-center">
          <div
            ref={captureRef}
            className="relative flex aspect-[9/16] w-64 flex-col items-center justify-between overflow-hidden rounded-3xl border-2 border-white/60 bg-gradient-to-b from-[#2E1052] via-[#5B21B6] to-[#240B3B] p-5 text-center shadow-2xl"
          >
            <img
              src={data.heroImageSrc}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#2E1052]/80 via-[#4C1D95]/50 to-[#240B3B]/90" />

            <div className="relative z-10 flex flex-col items-center pt-2">
              <VioletButterflySvg size={38} palette="gold-violet" flapDuration={2} />
              <p className="mt-1 text-[9px] tracking-[0.28em] text-purple-100 uppercase">
                The Wedding Of
              </p>
              <h3 className="mt-1 font-script-royal text-3xl text-white">
                {data.coupleDisplayTitle}
              </h3>
              <p className="text-[11px] font-medium text-purple-100">
                {data.eventDateLabel}
              </p>
            </div>

            <div className="relative z-10 w-full rounded-2xl border border-purple-200 bg-white/95 p-3.5 shadow-md">
              <p className="text-[10px] font-bold tracking-widest text-[#6D28D9] uppercase">
                My Wish
              </p>
              <p className="mt-1.5 font-serif-editorial text-sm leading-snug text-[#2E104D] italic">
                &ldquo;{storyWish || "Bahagia selamanya!"}&rdquo;
              </p>
            </div>

            <div className="relative z-10 pb-1 text-[9px] tracking-widest text-white/90 uppercase">
              #{data.coupleDisplayTitle.replace(/[^a-zA-Z0-9]/g, "")}2027
            </div>
          </div>
        </div>

        {/* Custom Wish Input + Download Button */}
        <div className="mt-5 space-y-3">
          <textarea
            rows={2}
            maxLength={140}
            value={storyWish}
            onChange={(e) => setStoryWish(e.target.value)}
            placeholder="Ketik ucapan untuk kartu IG Story..."
            className="w-full rounded-2xl border border-purple-200 bg-white px-3.5 py-2.5 text-xs text-[#240B3B] placeholder-purple-400 shadow-sm focus:border-[#6D28D9] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleDownloadStory}
            disabled={downloading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4 text-white" />
            <span>
              {downloading
                ? "Menyiapkan Gambar..."
                : "Download Template IG Story (.PNG)"}
            </span>
          </button>
        </div>
      </DioramaFrame>

      {/* Closing Section */}
      <DioramaFrame
        id="closing"
        variant="dark"
        showTopCorners
        showBottomCorners
        perchedButterfly={{ position: "bottom-right", palette: "lavender" }}
        className="pb-28"
      >
        <div className="glass-white-violet rounded-3xl px-6 py-8 text-center text-[#2E104D]">
          <div className="mx-auto mb-3 flex justify-center">
            <VioletButterflySvg size={50} palette="amethyst" flapDuration={1.3} />
          </div>

          <p className="text-xs leading-relaxed text-[#3B0764]/90">
            {data.closingMessage}
          </p>

          <VioletDivider className="my-4" />

          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#6D28D9] uppercase">
            Kami Yang Berbahagia
          </p>
          <h2 className="mt-2 font-script-royal text-4xl text-[#4C1D95]">
            {data.coupleDisplayTitle}
          </h2>

          <div className="mt-4 space-y-1 text-[11px] font-medium text-[#3B0764]/85">
            {data.invitedByFamilies.map((fam) => (
              <p key={fam}>{fam}</p>
            ))}
          </div>
        </div>

        <footer className="mt-8 text-center text-[11px] text-purple-100/80">
          <p>{data.coupleDisplayTitle}</p>
        </footer>
      </DioramaFrame>
    </>
  );
}
