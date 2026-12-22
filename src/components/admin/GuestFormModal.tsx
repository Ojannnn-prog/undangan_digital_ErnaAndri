"use client";

import React, { useState } from "react";
import { Link2, Phone, Save, X } from "lucide-react";
import type { GuestRecord } from "@/db/schema";

interface GuestFormModalProps {
  open: boolean;
  editingGuest: GuestRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

const GROUP_PRESETS = [
  "Keluarga Mempelai Wanita",
  "Keluarga Mempelai Pria",
  "Grup Angkatan & Komunitas",
  "Sahabat & Rekan",
  "Keluarga Besar",
  "VIP",
  "Tamu Undangan",
];

export function GuestFormModal({
  open,
  editingGuest,
  onClose,
  onSaved,
}: GuestFormModalProps) {
  const initialType =
    editingGuest?.targetType === "link" ? "link" : "phone";

  const [targetType, setTargetType] = useState<"phone" | "link">(initialType);
  const [name, setName] = useState(editingGuest?.name ?? "");
  const [phone, setPhone] = useState(editingGuest?.phone ?? "");
  const [targetUrl, setTargetUrl] = useState(editingGuest?.targetUrl ?? "");
  const [groupName, setGroupName] = useState(
    editingGuest?.groupName ??
      (initialType === "link" ? "Grup Angkatan & Komunitas" : "Tamu Undangan")
  );
  const [tableNumber, setTableNumber] = useState(
    editingGuest?.tableNumber ?? ""
  );
  const [seatNumber, setSeatNumber] = useState(editingGuest?.seatNumber ?? "");
  const [notes, setNotes] = useState(editingGuest?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleModeSwitch = (nextMode: "phone" | "link") => {
    setTargetType(nextMode);
    setError(null);
    if (!editingGuest) {
      if (nextMode === "link" && groupName === "Tamu Undangan") {
        setGroupName("Grup Angkatan & Komunitas");
      } else if (
        nextMode === "phone" &&
        groupName === "Grup Angkatan & Komunitas"
      ) {
        setGroupName("Tamu Undangan");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    try {
      const url = editingGuest
        ? `/api/admin/guests/${editingGuest.id}`
        : "/api/admin/guests";
      const method = editingGuest ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          targetType,
          phone: targetType === "phone" ? phone : "",
          targetUrl: targetType === "link" ? targetUrl : "",
          groupName,
          tableNumber,
          seatNumber,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan data tamu.");
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Koneksi terganggu. Silakan coba kembali.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-violet relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-serif-editorial text-2xl font-semibold text-white">
              {editingGuest ? "Edit Data Tamu / Grup" : "Tambah Tamu / Grup WA"}
            </h3>
            <p className="mt-1 text-xs text-purple-200/75">
              {targetType === "phone"
                ? "Nomor HP otomatis dinormalisasi ke format WhatsApp (628...)."
                : "Masukkan link grup WhatsApp atau tautan tujuan agar template undangan siap dikirim."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-purple-900/70 p-2 text-purple-100 hover:bg-purple-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Target Type Toggle */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-purple-300/20 bg-[#150720]/85 p-1.5">
          <button
            type="button"
            onClick={() => handleModeSwitch("phone")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              targetType === "phone"
                ? "bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white shadow"
                : "text-purple-200/75 hover:text-white"
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Nomor WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("link")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
              targetType === "link"
                ? "bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white shadow"
                : "text-purple-200/75 hover:text-white"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Link Grup WA / Tautan</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-purple-200">
              {targetType === "link"
                ? "Nama Grup Tamu *"
                : "Nama Tamu Undangan *"}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                targetType === "link"
                  ? "Contoh: Grup Angkatan 2019 / Alumni SMAN 1"
                  : "Contoh: Bapak Ahmad Fauzi & Ibu"
              }
              className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {targetType === "phone" ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-purple-200">
                  Nomor Handphone / WhatsApp *
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium text-purple-200">
                  URL Grup WhatsApp / Tautan *
                </label>
                <input
                  type="text"
                  required
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-purple-200">
                Grup / Kategori
              </label>
              <input
                type="text"
                list="guest-group-presets"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Pilih atau ketik nama grup"
                className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
              />
              <datalist id="guest-group-presets">
                {GROUP_PRESETS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          {targetType === "link" && (
            <div className="rounded-xl border border-purple-300/20 bg-purple-950/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-purple-100/85">
              Saat klik <strong className="text-white">Kirim Grup</strong>, tautan grup
              langsung dibuka dan teks template undangan otomatis tersalin untuk
              ditempel di chat grup. Jika URL berupa{" "}
              <code className="text-emerald-200">wa.me/...</code> atau via tombol{" "}
              <strong className="text-white">Picker WA</strong>, teks undangan langsung
              terisi otomatis di WhatsApp.
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-purple-200">
                Meja (Opsional)
              </label>
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="Violet 01"
                className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-purple-200">
                Kursi (Opsional)
              </label>
              <input
                type="text"
                value={seatNumber}
                onChange={(e) => setSeatNumber(e.target.value)}
                placeholder="A-01"
                className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-purple-200">
              Catatan Tambahan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                targetType === "link"
                  ? "Contoh: Grup WhatsApp Alumni Angkatan 2019"
                  : "Contoh: Tamu VIP keluarga Sumedang"
              }
              className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3.5 py-2.5 text-xs text-white focus:border-white/60 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-purple-300/25 px-5 py-2 text-xs text-purple-200 hover:bg-purple-900/60 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-2 text-xs font-bold text-[#4C1D95] shadow-lg hover:bg-purple-50 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5 text-[#5B21B6]" />
              <span>{saving ? "Menyimpan..." : "Simpan Tamu"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
