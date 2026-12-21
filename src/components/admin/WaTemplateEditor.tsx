"use client";

import React, { useState } from "react";
import { RotateCcw, Save, X } from "lucide-react";
import {
  DEFAULT_WA_CAPTION_TEMPLATE,
  renderWaCaption,
} from "@/lib/wa-template";

interface WaTemplateEditorProps {
  open: boolean;
  template: string;
  baseUrl: string;
  onClose: () => void;
  onSaved: (nextTemplate: string) => void;
}

const PLACEHOLDERS = [
  "{nama}",
  "{link}",
  "{mempelai}",
  "{tanggal}",
  "{waktu}",
  "{lokasi}",
  "{maps}",
];

export function WaTemplateEditor({
  open,
  template,
  baseUrl,
  onClose,
  onSaved,
}: WaTemplateEditorProps) {
  const [draft, setDraft] = useState(template);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!open) return null;

  const previewText = renderWaCaption(
    draft,
    "Bapak Ahmad Fauzi",
    `${baseUrl}/?to=${encodeURIComponent("Bapak Ahmad Fauzi")}`
  );

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ waTemplate: draft }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; waTemplate?: string };
      if (!res.ok || !data.ok) {
        setFeedback(data.error ?? "Gagal menyimpan template.");
        return;
      }
      onSaved(data.waTemplate ?? draft);
      setFeedback("Template caption WhatsApp berhasil disimpan ke Neon!");
    } catch {
      setFeedback("Koneksi gagal saat menyimpan.");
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
        className="glass-violet relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-serif-editorial text-2xl font-semibold text-white">
              Editor Caption Undangan WhatsApp
            </h3>
            <p className="mt-1 text-xs text-purple-200/80">
              Sesuaikan pesan yang otomatis terisi saat Anda menekan tombol{" "}
              <strong className="text-white">Kirim WA</strong>.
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

        <div className="mt-4 flex flex-wrap gap-1.5">
          {PLACEHOLDERS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setDraft((prev) => `${prev} ${tag}`)}
              className="rounded-full border border-white/30 bg-purple-950/70 px-3 py-1 font-mono text-[11px] text-white hover:bg-purple-800 cursor-pointer"
            >
              + {tag}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-purple-200">
              Template Teks
            </label>
            <textarea
              rows={12}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full rounded-2xl border border-purple-300/25 bg-[#14071F]/85 p-3.5 text-xs leading-relaxed text-white focus:border-white/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white">
              <span>Pratinjau Pesan WhatsApp</span>
            </label>
            <div className="h-[268px] overflow-y-auto rounded-2xl border border-emerald-400/25 bg-[#0F241D]/75 p-4 text-xs leading-relaxed whitespace-pre-wrap text-emerald-50">
              {previewText}
            </div>
          </div>
        </div>

        {feedback && (
          <p className="mt-3 rounded-xl border border-purple-300/25 bg-purple-950/70 px-4 py-2 text-xs text-white">
            {feedback}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_WA_CAPTION_TEMPLATE)}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-purple-950/60 px-4 py-2 text-xs font-medium text-purple-200 hover:bg-purple-900 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-[#4C1D95] shadow-lg hover:bg-purple-50 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5 text-[#5B21B6]" />
            <span>{saving ? "Menyimpan..." : "Simpan Template"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
