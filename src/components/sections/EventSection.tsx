"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarPlus, Clock, MapPin } from "lucide-react";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import { VioletDivider } from "@/components/motion/FloralOrnaments";
import type { WeddingInvitationData } from "@/types/invitation";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function EventSection({ data }: { data: WeddingInvitationData }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const update = () => setTimeLeft(computeTimeLeft(data.eventDateIso));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [data.eventDateIso]);

  const countdownUnits = [
    { label: "Hari", value: timeLeft.days },
    { label: "Jam", value: timeLeft.hours },
    { label: "Menit", value: timeLeft.minutes },
    { label: "Detik", value: timeLeft.seconds },
  ];

  return (
    <DioramaFrame
      id="schedule"
      variant="light"
      showTopCorners
      showBottomCorners
      perchedButterfly={{ position: "top-right", palette: "amethyst" }}
    >
      <div className="text-center">
        <p className="text-[11px] font-semibold tracking-[0.3em] text-[#6D28D9] uppercase">
          Save The Date
        </p>
        <h2 className="mt-2 font-script-royal text-4xl text-[#4C1D95]">
          Rangkaian Acara
        </h2>
        <VioletDivider tone="on-light" />
      </div>

      {/* Real-time Countdown */}
      <div className="mt-6 grid grid-cols-4 gap-2.5">
        {countdownUnits.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center rounded-2xl border border-purple-200 bg-white py-3.5 text-center shadow-[0_8px_24px_rgba(91,33,182,0.12)]"
          >
            <span className="font-serif-editorial text-2xl font-bold text-[#4C1D95] sm:text-3xl">
              {String(unit.value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[10px] font-semibold tracking-widest text-[#6D28D9]/80 uppercase">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      {/* Events List (Rich Royal Purple Cards over Pearl White Backdrop) */}
      <div className="mt-7 flex flex-col gap-5">
        {data.events.map((ev, idx) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.65, delay: idx * 0.12 }}
            className="rounded-3xl border border-purple-300/40 bg-gradient-to-br from-[#4C1D95] via-[#5B21B6] to-[#3B0764] p-6 text-center shadow-xl"
          >
            <h3 className="font-serif-editorial text-2xl font-semibold text-white">
              {ev.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-purple-100">
              {ev.dayLabel}, {ev.dateLabel}
            </p>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs text-white">
              <Clock className="h-3.5 w-3.5 text-white" />
              <span>{ev.timeLabel}</span>
            </div>

            <div className="mt-4 space-y-1 text-xs text-purple-100/90">
              <p className="text-sm font-semibold text-white">{ev.venueName}</p>
              <p className="leading-relaxed text-purple-100/85">{ev.address}</p>
            </div>

            {ev.isLimited && ev.limitedNote && (
              <div className="mt-4 rounded-xl border border-dashed border-white/35 bg-white/10 p-3 text-center text-[11px] text-purple-50">
                <span>{ev.limitedNote}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <a
                href={ev.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#4C1D95] shadow-md transition hover:bg-purple-50"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Navigasi Map</span>
              </a>
              <a
                href={ev.calendarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-purple-900/45 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-white" />
                <span>Simpan Tanggal</span>
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </DioramaFrame>
  );
}
