"use client";

import React from "react";
import { CheckCircle2, Clock, Send, Users } from "lucide-react";
import type { GuestRecord, RsvpWishRecord } from "@/db/schema";

interface DashboardChartsProps {
  guests: GuestRecord[];
  wishes: RsvpWishRecord[];
}

export function DashboardCharts({ guests, wishes }: DashboardChartsProps) {
  const totalGuests = guests.length;
  const sentCount = guests.filter((g) => g.waSent).length;
  const unsentCount = totalGuests - sentCount;
  const sentPercent = totalGuests > 0 ? Math.round((sentCount / totalGuests) * 100) : 0;

  const rsvpHadirList = wishes.filter((w) => w.attendance === "hadir");
  const rsvpTidakList = wishes.filter((w) => w.attendance === "tidak_hadir");
  const rsvpRaguList = wishes.filter((w) => w.attendance === "masih_ragu");
  const totalPaxHadir = rsvpHadirList.reduce((sum, w) => sum + (w.guestCount || 1), 0);

  // Breakdown by Group
  const groupMap = new Map<string, { total: number; sent: number }>();
  for (const g of guests) {
    const key = g.groupName || "Tamu Undangan";
    const cur = groupMap.get(key) ?? { total: 0, sent: 0 };
    cur.total += 1;
    if (g.waSent) cur.sent += 1;
    groupMap.set(key, cur);
  }
  const groupEntries = Array.from(groupMap.entries()).sort(
    (a, b) => b[1].total - a[1].total
  );

  // SVG Donut Circle math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (sentPercent / 100) * circumference;

  const totalRsvp = wishes.length || 1;
  const pctHadir = Math.round((rsvpHadirList.length / totalRsvp) * 100);
  const pctRagu = Math.round((rsvpRaguList.length / totalRsvp) * 100);
  const pctTidak = Math.max(0, 100 - pctHadir - pctRagu);

  return (
    <div className="space-y-5">
      {/* 4 Luxury KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-violet rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-purple-200/80 uppercase">
              Total Tamu
            </span>
            <div className="rounded-2xl bg-white/95 p-2.5 text-[#5B21B6] shadow-sm">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-serif-editorial text-4xl font-bold text-white">
            {totalGuests}
          </p>
          <p className="mt-1 text-[11px] text-purple-200/75">
            Terdaftar di database Neon
          </p>
        </div>

        <div className="glass-violet rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-emerald-200/85 uppercase">
              Sudah Dikirim WA
            </span>
            <div className="rounded-2xl bg-emerald-500/20 p-2.5 text-emerald-300">
              <Send className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-serif-editorial text-4xl font-bold text-emerald-300">
            {sentCount}
          </p>
          <p className="mt-1 text-[11px] text-emerald-200/75">
            {sentPercent}% dari keseluruhan tamu
          </p>
        </div>

        <div className="glass-violet rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-purple-100/90 uppercase">
              Belum Dikirim
            </span>
            <div className="rounded-2xl bg-white/15 p-2.5 text-white">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-serif-editorial text-4xl font-bold text-white">
            {unsentCount}
          </p>
          <p className="mt-1 text-[11px] text-purple-200/75">
            {totalGuests > 0 ? 100 - sentPercent : 0}% menunggu pengiriman
          </p>
        </div>

        <div className="glass-violet rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-purple-200/80 uppercase">
              Konfirmasi Hadir
            </span>
            <div className="rounded-2xl bg-white/95 p-2.5 text-[#5B21B6] shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-serif-editorial text-4xl font-bold text-white">
            {rsvpHadirList.length}
            <span className="ml-2 text-sm font-normal text-purple-100">
              ({totalPaxHadir} pax)
            </span>
          </p>
          <p className="mt-1 text-[11px] text-purple-200/75">
            Dari total {wishes.length} respon RSVP
          </p>
        </div>
      </div>

      {/* Data Visualizations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Donut Chart: Delivery Progress */}
        <div className="glass-violet flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-white">
              Progres Pengiriman Undangan
            </h3>
            <p className="mt-0.5 text-xs text-purple-200/75">
              Perbandingan tamu yang sudah dan belum dikirim via WhatsApp
            </p>
          </div>

          <div className="my-5 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="relative flex items-center justify-center">
              <svg width="140" height="140" className="-rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(196, 181, 253, 0.16)"
                  strokeWidth="14"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="url(#violetGoldGrad)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700"
                />
                <defs>
                  <linearGradient id="violetGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="50%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute text-center">
                <p className="font-serif-editorial text-3xl font-bold text-white">
                  {sentPercent}%
                </p>
                <p className="text-[10px] tracking-wider text-purple-200/75 uppercase">
                  Terkirim
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                <div>
                  <p className="font-semibold text-white">
                    Sudah Dikirim ({sentCount})
                  </p>
                  <p className="text-[11px] text-purple-200/70">
                    Link &amp; caption telah dibuka
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-3 w-3 rounded-full bg-purple-300/35" />
                <div>
                  <p className="font-semibold text-purple-100">
                    Belum Dikirim ({unsentCount})
                  </p>
                  <p className="text-[11px] text-purple-200/70">
                    Siap dikirim via tombol WA
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bar Charts: Group Breakdown & RSVP Distribution */}
        <div className="glass-violet flex flex-col justify-between rounded-3xl p-6 lg:col-span-7">
          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-white">
              Distribusi Grup Tamu &amp; RSVP
            </h3>
            <p className="mt-0.5 text-xs text-purple-200/75">
              Rincian progres kirim per kategori tamu serta status kehadiran
            </p>
          </div>

          <div className="mt-4 max-h-52 space-y-3 overflow-y-auto pr-1">
            {groupEntries.length === 0 ? (
              <p className="rounded-2xl border border-purple-300/15 bg-purple-950/50 p-4 text-center text-xs text-purple-200/70">
                Belum ada data tamu. Tambahkan tamu manual atau import file Excel/CSV.
              </p>
            ) : (
              groupEntries.map(([group, stats]) => {
                const pct =
                  stats.total > 0 ? Math.round((stats.sent / stats.total) * 100) : 0;
                return (
                  <div key={group} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-purple-100">{group}</span>
                      <span className="text-purple-200/80">
                        {stats.sent} / {stats.total} terkirim ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-purple-950/80">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#C084FC] to-white transition-all duration-500"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Stacked RSVP Bar */}
          <div className="mt-5 border-t border-purple-300/15 pt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-purple-100">
                Proporsi Respon RSVP ({wishes.length} respon)
              </span>
              <div className="flex gap-3 text-[11px]">
                <span className="text-emerald-300">
                  Hadir: {rsvpHadirList.length}
                </span>
                <span className="text-amber-300">
                  Ragu: {rsvpRaguList.length}
                </span>
                <span className="text-rose-300">
                  Tidak: {rsvpTidakList.length}
                </span>
              </div>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-purple-950/80">
              {wishes.length > 0 && (
                <>
                  <div
                    style={{ width: `${pctHadir}%` }}
                    className="bg-emerald-400 transition-all duration-500"
                  />
                  <div
                    style={{ width: `${pctRagu}%` }}
                    className="bg-amber-400 transition-all duration-500"
                  />
                  <div
                    style={{ width: `${pctTidak}%` }}
                    className="bg-rose-400 transition-all duration-500"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
