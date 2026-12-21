"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gift,
  MessageSquareHeart,
  Package,
  Send,
} from "lucide-react";
import { DioramaFrame } from "@/components/motion/DioramaFrame";
import { VioletDivider } from "@/components/motion/FloralOrnaments";
import type {
  AttendanceStatus,
  WeddingInvitationData,
  WishEntry,
} from "@/types/invitation";

const PAGE_SIZE = 4;

const ATTENDANCE_LABELS: Record<
  AttendanceStatus,
  { label: string; badgeClass: string }
> = {
  hadir: {
    label: "Hadir",
    badgeClass: "bg-emerald-500/20 text-emerald-200 border-emerald-400/35",
  },
  tidak_hadir: {
    label: "Tidak Hadir",
    badgeClass: "bg-rose-500/20 text-rose-200 border-rose-400/35",
  },
  masih_ragu: {
    label: "Masih Ragu",
    badgeClass: "bg-amber-500/20 text-amber-200 border-amber-400/35",
  },
};

export function GiftAndWishSection({
  data,
  guestName,
}: {
  data: WeddingInvitationData;
  guestName: string;
}) {
  // Gift state
  const [giftTab, setGiftTab] = useState<"none" | "amplop" | "kado">("amplop");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Wishes & RSVP state backed by Neon Postgres API (/api/wishes)
  const [wishes, setWishes] = useState<WishEntry[]>(data.initialWishes);
  const [nameInput, setNameInput] = useState(
    guestName === "Tamu Undangan" ? "" : guestName
  );
  const [attendance, setAttendance] = useState<AttendanceStatus>("hadir");
  const [guestCount, setGuestCount] = useState<number>(1);
  const [messageInput, setMessageInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    const cleanMsg = messageInput.trim();
    if (cleanName.length < 2 || cleanMsg.length < 2 || isSubmitting) return;

    setIsSubmitting(true);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: cleanName,
          attendance,
          guestCount: attendance === "hadir" ? guestCount : 0,
          message: cleanMsg,
        }),
      });
      const payload = (await res.json()) as { wish?: WishEntry; error?: string };
      if (!res.ok || !payload.wish) {
        setErrorNotice(payload.error ?? "Gagal mengirim ucapan.");
        return;
      }

      setWishes((prev) => [payload.wish!, ...prev]);
      setMessageInput("");
      setPage(1);
      setSubmittedNotice(
        "Terima kasih! Konfirmasi kehadiran & ucapan Anda telah tersimpan."
      );
      window.setTimeout(() => setSubmittedNotice(null), 4000);
    } catch {
      setErrorNotice("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const counts = {
    hadir: wishes.filter((w) => w.attendance === "hadir").length,
    tidak_hadir: wishes.filter((w) => w.attendance === "tidak_hadir").length,
    masih_ragu: wishes.filter((w) => w.attendance === "masih_ragu").length,
  };

  const totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));
  const pagedWishes = wishes.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      {/* Wedding Gift / Amplop Digital (Aksen Latar Putih Elegan) */}
      <DioramaFrame
        id="gift"
        variant="light"
        showTopCorners
        perchedButterfly={{ position: "top-right", palette: "amethyst" }}
      >
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.3em] text-[#6D28D9] uppercase">
            Tanda Kasih
          </p>
          <h2 className="mt-2 font-script-royal text-4xl text-[#4C1D95]">
            Wedding Gift
          </h2>
          <VioletDivider tone="on-light" />
          <p className="mt-2 text-xs leading-relaxed text-[#3B0764]/85">
            Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi
            adalah ungkapan tanda kasih, Anda dapat menggunakan fitur di bawah ini.
          </p>
        </div>

        {/* Toggle Buttons */}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setGiftTab(giftTab === "amplop" ? "none" : "amplop")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
              giftTab === "amplop"
                ? "bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow-lg"
                : "border border-purple-200 bg-white text-[#4C1D95] shadow-sm"
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>Amplop Online</span>
          </button>

          <button
            type="button"
            onClick={() => setGiftTab(giftTab === "kado" ? "none" : "kado")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer ${
              giftTab === "kado"
                ? "bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow-lg"
                : "border border-purple-200 bg-white text-[#4C1D95] shadow-sm"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Kirim Kado</span>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {giftTab === "amplop" && (
            <motion.div
              key="amplop-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-6 space-y-4"
            >
              {data.bankAccounts.map((bank) => (
                <div
                  key={bank.id}
                  className={`relative overflow-hidden rounded-3xl border border-white/40 bg-gradient-to-br ${bank.accentGradient} p-5 shadow-xl`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold tracking-wider text-[#4C1D95]">
                      {bank.bankCode}
                    </span>
                    <span className="text-xs font-semibold text-purple-100">
                      {bank.bankName}
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-xl font-bold tracking-wider text-white">
                    {bank.accountNumber}
                  </p>
                  <p className="mt-1 text-xs font-medium text-purple-100">
                    A.N {bank.accountHolder}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleCopy(bank.id, bank.accountNumber)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#4C1D95] shadow-sm transition hover:bg-purple-50 cursor-pointer"
                  >
                    {copiedKey === bank.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Nomor Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#5B21B6]" />
                        <span>Salin No. Rekening</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </motion.div>
          )}

          {giftTab === "kado" && (
            <motion.div
              key="kado-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="glass-white-violet mt-6 rounded-3xl p-6 text-center text-[#2E104D]"
            >
              <p className="text-sm font-bold text-[#4C1D95]">
                Penerima: {data.giftAddress.recipientName}
              </p>
              <p className="mt-1 text-xs text-[#6D28D9]">
                Telp: {data.giftAddress.phone}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#2E104D]">
                {data.giftAddress.address}
              </p>
              <p className="mt-2 text-[11px] text-[#6D28D9]/80 italic">
                {data.giftAddress.note}
              </p>
              <button
                type="button"
                onClick={() => handleCopy("alamat", data.giftAddress.address)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4C1D95] cursor-pointer"
              >
                {copiedKey === "alamat" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Alamat Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Alamat Kirim Kado</span>
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </DioramaFrame>

      {/* RSVP & Ucapan Doa */}
      <DioramaFrame
        id="wish"
        variant="dark"
        showTopCorners
        showBottomCorners
        perchedButterfly={{ position: "top-left", palette: "lavender" }}
      >
        <div className="text-center">
          <p className="text-[11px] font-semibold tracking-[0.3em] text-purple-100/90 uppercase">
            RSVP &amp; Wishes
          </p>
          <h2 className="mt-2 font-script-royal text-4xl text-white">
            Ucapan &amp; Doa
          </h2>
          <VioletDivider />
        </div>

        {/* Attendance Summary Cards */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-2xl border border-white/30 bg-white/95 py-2.5 shadow-sm">
            <p className="text-lg font-bold text-[#4C1D95]">{counts.hadir}</p>
            <p className="text-[10px] font-semibold tracking-wider text-[#6D28D9] uppercase">
              Hadir
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-purple-900/60 py-2.5">
            <p className="text-lg font-bold text-white">{counts.tidak_hadir}</p>
            <p className="text-[10px] tracking-wider text-purple-100/85 uppercase">
              Tidak Hadir
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-purple-900/60 py-2.5">
            <p className="text-lg font-bold text-purple-100">{counts.masih_ragu}</p>
            <p className="text-[10px] tracking-wider text-purple-100/85 uppercase">
              Masih Ragu
            </p>
          </div>
        </div>

        {/* RSVP + Wish Form */}
        <form
          onSubmit={handleSubmitWish}
          className="glass-white-violet mt-5 space-y-3.5 rounded-3xl p-5 text-[#2E104D]"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4C1D95]">
              Nama Tamu
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="w-full rounded-xl border border-purple-200 bg-purple-50/70 px-3.5 py-2.5 text-xs text-[#240B3B] placeholder-purple-400 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#4C1D95]">
              Konfirmasi Kehadiran
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["hadir", "tidak_hadir", "masih_ragu"] as AttendanceStatus[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAttendance(st)}
                    className={`rounded-xl border py-2 text-[11px] font-semibold transition cursor-pointer ${
                      attendance === st
                        ? "border-[#5B21B6] bg-[#5B21B6] text-white shadow-sm"
                        : "border-purple-200 bg-purple-50 text-[#5B21B6]"
                    }`}
                  >
                    {ATTENDANCE_LABELS[st].label}
                  </button>
                )
              )}
            </div>
          </div>

          {attendance === "hadir" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4C1D95]">
                Jumlah Tamu Hadir
              </label>
              <select
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full rounded-xl border border-purple-200 bg-purple-50/70 px-3.5 py-2.5 text-xs text-[#240B3B] focus:border-[#6D28D9] focus:outline-none"
              >
                <option value={1}>1 Orang</option>
                <option value={2}>2 Orang</option>
                <option value={3}>3 Orang</option>
                <option value={4}>4 Orang (Keluarga)</option>
              </select>
            </div>
          )}

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[#4C1D95]">
              <label>Ucapan &amp; Doa</label>
              <span className="text-[10px] font-normal text-[#6D28D9]/75">
                {messageInput.length}/500
              </span>
            </div>
            <textarea
              required
              minLength={2}
              maxLength={500}
              rows={3}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Tuliskan doa dan ucapan terbaik untuk kedua mempelai..."
              className="w-full rounded-xl border border-purple-200 bg-purple-50/70 px-3.5 py-2.5 text-xs text-[#240B3B] placeholder-purple-400 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] py-3 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {isSubmitting ? "Menyimpan..." : "Kirim Ucapan & RSVP"}
            </span>
          </button>

          {errorNotice && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 p-2.5 text-center text-[11px] text-rose-700">
              {errorNotice}
            </p>
          )}

          {submittedNotice && (
            <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-center text-[11px] text-emerald-700">
              {submittedNotice}
            </p>
          )}
        </form>

        {/* Wishes Feed */}
        <div className="mt-6 space-y-3">
          {pagedWishes.length === 0 ? (
            <div className="rounded-2xl border border-white/25 bg-[#311059]/75 p-6 text-center text-xs text-purple-100/85">
              Belum ada ucapan yang masuk. Jadilah yang pertama menuliskan doa restu untuk Erna &amp; Andri.
            </div>
          ) : (
            pagedWishes.map((item) => {
            const meta = ATTENDANCE_LABELS[item.attendance];
            return (
              <div
                key={item.id}
                className="glass-white-violet rounded-2xl p-4 text-[#2E104D]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareHeart className="h-4 w-4 text-[#6D28D9]" />
                    <span className="text-xs font-bold text-[#240B3B]">
                      {item.guestName}
                    </span>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      item.attendance === "hadir"
                        ? "border-purple-300 bg-purple-100 text-[#4C1D95]"
                        : item.attendance === "tidak_hadir"
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-purple-200 bg-purple-50 text-purple-700"
                    }`}
                  >
                    {meta.label}
                    {item.attendance === "hadir" && item.guestCount > 1
                      ? ` (${item.guestCount})`
                      : ""}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#3B0764]/90">
                  {item.message}
                </p>
                <p className="mt-2 text-[10px] text-[#6D28D9]/75">
                  {item.createdAt}
                </p>
              </div>
            );
          })
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-purple-300/25 bg-purple-950/70 p-2 text-purple-100 disabled:opacity-40 cursor-pointer"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs text-purple-200">
                Halaman {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-full border border-purple-300/25 bg-purple-950/70 p-2 text-purple-100 disabled:opacity-40 cursor-pointer"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </DioramaFrame>
    </>
  );
}
