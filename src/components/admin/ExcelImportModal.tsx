"use client";

import React, { useState } from "react";
import { Check, FileSpreadsheet, Upload, X } from "lucide-react";
import * as XLSX from "xlsx";
import { normalizeIndonesianPhone, normalizeTargetUrl } from "@/lib/phone";

interface ParsedImportRow {
  name: string;
  targetType: "phone" | "link";
  phoneRaw: string;
  phoneNormalized: string;
  targetUrlRaw: string;
  targetUrlNormalized: string;
  valid: boolean;
  error?: string;
  groupName: string;
  tableNumber: string;
  seatNumber: string;
  notes: string;
}

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

function pickColumn(
  row: Record<string, unknown>,
  candidates: string[]
): string {
  const entries = Object.entries(row);
  for (const cand of candidates) {
    const found = entries.find(([k]) =>
      k.toLowerCase().trim().replace(/[\s_-]+/g, "") === cand
    );
    if (found && found[1] !== undefined && found[1] !== null) {
      return String(found[1]).trim();
    }
  }
  return "";
}

export function downloadTemplateFile(format: "xlsx" | "csv") {
  const templateRows = [
    {
      "Nama Tamu": "Bapak Ahmad Fauzi",
      "No HP": "081234567890",
      "Link Grup": "",
      Grup: "Keluarga Mempelai Wanita",
      Meja: "VIP 01",
      Kursi: "A-01",
      Catatan: "Hadir bersama istri",
    },
    {
      "Nama Tamu": "Teh Rina Kartika",
      "No HP": "085798765432",
      "Link Grup": "",
      Grup: "Sahabat Erna",
      Meja: "Lavender 02",
      Kursi: "B-04",
      Catatan: "",
    },
    {
      "Nama Tamu": "Grup Angkatan 2019",
      "No HP": "",
      "Link Grup": "https://chat.whatsapp.com/ContohLinkGrup2019",
      Grup: "Grup Angkatan & Komunitas",
      Meja: "",
      Kursi: "",
      Catatan: "Kirim ke grup angkatan",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateRows);
  worksheet["!cols"] = [
    { wch: 26 },
    { wch: 18 },
    { wch: 42 },
    { wch: 26 },
    { wch: 14 },
    { wch: 10 },
    { wch: 26 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Template Tamu");

  if (format === "csv") {
    XLSX.writeFile(workbook, "template-tamu-erna-andri.csv", {
      bookType: "csv",
    });
  } else {
    XLSX.writeFile(workbook, "template-tamu-erna-andri.xlsx");
  }
}

export function ExcelImportModal({
  open,
  onClose,
  onImported,
}: ExcelImportModalProps) {
  const [rows, setRows] = useState<ParsedImportRow[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [importing, setImporting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setResultMsg(null);
    setFileName(file.name);

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran file maksimal 5MB.");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setErrorMsg("File tidak memiliki sheet data.");
        return;
      }
      const sheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });

      const parsed: ParsedImportRow[] = rawJson
        .map((r) => {
          const name = pickColumn(r, [
            "namatamu",
            "nama",
            "name",
            "tamu",
            "guestname",
            "namagrup",
          ]);
          const phoneRaw = pickColumn(r, [
            "nohp",
            "hp",
            "nomorhp",
            "nomorhandphone",
            "handphone",
            "whatsapp",
            "nowa",
            "wa",
            "phone",
            "telepon",
            "telp",
          ]);
          const targetUrlRaw = pickColumn(r, [
            "linkgrup",
            "urlgrup",
            "tautangrup",
            "tautan",
            "link",
            "url",
            "targeturl",
            "wagroup",
          ]);

          const isLinkRow = !phoneRaw && Boolean(targetUrlRaw);
          const targetType: "phone" | "link" = isLinkRow ? "link" : "phone";

          const groupName =
            pickColumn(r, ["grup", "group", "kategori", "kelompok"]) ||
            (isLinkRow ? "Grup Angkatan & Komunitas" : "Tamu Undangan");
          const tableNumber = pickColumn(r, ["meja", "table", "tablenumber"]);
          const seatNumber = pickColumn(r, ["kursi", "seat", "seatnumber"]);
          const notes = pickColumn(r, ["catatan", "notes", "keterangan"]);

          const validName = name.length >= 2;

          if (isLinkRow) {
            const urlCheck = normalizeTargetUrl(targetUrlRaw);
            const valid = validName && urlCheck.valid;
            const error = !validName
              ? "Nama minimal 2 huruf"
              : urlCheck.error;
            return {
              name,
              targetType,
              phoneRaw: "",
              phoneNormalized: "",
              targetUrlRaw,
              targetUrlNormalized: urlCheck.normalized,
              valid,
              error,
              groupName,
              tableNumber,
              seatNumber,
              notes,
            };
          }

          const phoneCheck = normalizeIndonesianPhone(phoneRaw);
          const valid = validName && phoneCheck.valid;
          const error = !validName
            ? "Nama minimal 2 huruf"
            : phoneCheck.error;

          return {
            name,
            targetType,
            phoneRaw,
            phoneNormalized: phoneCheck.normalized,
            targetUrlRaw: "",
            targetUrlNormalized: "",
            valid,
            error,
            groupName,
            tableNumber,
            seatNumber,
            notes,
          };
        })
        .filter((r) => r.name || r.phoneRaw || r.targetUrlRaw);

      if (parsed.length === 0) {
        setErrorMsg(
          "Tidak ditemukan baris data. Pastikan menggunakan header 'Nama Tamu' dan 'No HP' atau 'Link Grup' sesuai template."
        );
        return;
      }
      setRows(parsed.slice(0, 2000));
    } catch {
      setErrorMsg("Gagal membaca file Excel/CSV. Pastikan format file benar.");
    }
  };

  const validRows = rows.filter((r) => r.valid);

  const handleConfirmImport = async () => {
    if (validRows.length === 0 || importing) return;
    setImporting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/guests/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: validRows.map((r) => ({
            name: r.name,
            targetType: r.targetType,
            phone: r.targetType === "phone" ? r.phoneNormalized : "",
            targetUrl: r.targetType === "link" ? r.targetUrlNormalized : "",
            groupName: r.groupName,
            tableNumber: r.tableNumber || undefined,
            seatNumber: r.seatNumber || undefined,
            notes: r.notes || undefined,
          })),
        }),
      });
      const data = (await res.json()) as {
        insertedCount?: number;
        skippedDuplicate?: number;
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mengimpor data.");
        return;
      }
      setResultMsg(
        `Berhasil mengimpor ${data.insertedCount ?? 0} tamu ke Neon (${data.skippedDuplicate ?? 0} duplikat dilewati).`
      );
      onImported();
      window.setTimeout(() => {
        setRows([]);
        setFileName("");
        setResultMsg(null);
        onClose();
      }, 1200);
    } catch {
      setErrorMsg("Koneksi terganggu saat import.");
    } finally {
      setImporting(false);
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
              Import Tamu / Grup WA (Excel / CSV)
            </h3>
            <p className="mt-1 text-xs text-purple-200/80">
              Unduh template terlebih dahulu. Mendukung kolom{" "}
              <strong className="text-white">No HP</strong> (pribadi) maupun{" "}
              <strong className="text-white">Link Grup</strong> (grup WA / tautan).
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

        {/* Download Template Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-purple-300/20 bg-purple-950/60 p-3.5">
          <span className="text-xs font-medium text-purple-100">
            Unduh Template:
          </span>
          <button
            type="button"
            onClick={() => downloadTemplateFile("xlsx")}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white px-3.5 py-1.5 text-xs font-bold text-[#4C1D95] hover:bg-purple-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Template Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTemplateFile("csv")}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/30 bg-purple-900/60 px-3.5 py-1.5 text-xs font-semibold text-purple-100 hover:bg-purple-800 cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Template CSV (.csv)</span>
          </button>
        </div>

        {/* File Picker */}
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-300/35 bg-[#150720]/70 px-4 py-7 text-center transition hover:border-white/70">
          <Upload className="h-7 w-7 text-white" />
          <p className="mt-2 text-xs font-semibold text-white">
            {fileName
              ? `File dipilih: ${fileName}`
              : "Pilih file .xlsx atau .csv dari perangkat Anda"}
          </p>
          <p className="mt-1 text-[11px] text-purple-200/70">
            Kolom wajib: Nama Tamu + (No HP atau Link Grup)
          </p>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {errorMsg && (
          <p className="mt-3 rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200">
            {errorMsg}
          </p>
        )}

        {resultMsg && (
          <p className="mt-3 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-2.5 text-xs text-emerald-200">
            {resultMsg}
          </p>
        )}

        {/* Preview Table */}
        {rows.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                Pratinjau Import: {validRows.length} valid dari {rows.length} baris
              </span>
            </div>
            <div className="max-h-56 overflow-auto rounded-2xl border border-purple-300/20">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#2A1040] text-[11px] text-purple-200">
                  <tr>
                    <th className="px-3 py-2">Nama Tamu / Grup</th>
                    <th className="px-3 py-2">Target WA / Tautan</th>
                    <th className="px-3 py-2">Grup</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-300/10 bg-[#180925]/90">
                  {rows.slice(0, 50).map((r, idx) => (
                    <tr key={`${r.name}-${idx}`}>
                      <td className="px-3 py-2 font-medium text-white">
                        {r.name || "-"}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-purple-100">
                        {r.targetType === "link"
                          ? r.valid
                            ? r.targetUrlNormalized
                            : r.targetUrlRaw || "-"
                          : r.valid
                            ? `+${r.phoneNormalized}`
                            : r.phoneRaw || "-"}
                      </td>
                      <td className="px-3 py-2 text-purple-200">{r.groupName}</td>
                      <td className="px-3 py-2">
                        {r.valid ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Check className="h-3 w-3" /> Siap
                          </span>
                        ) : (
                          <span className="text-rose-300">{r.error}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-purple-300/25 px-5 py-2 text-xs text-purple-200 hover:bg-purple-900/60 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={validRows.length === 0 || importing}
                onClick={handleConfirmImport}
                className="rounded-full bg-gradient-to-r from-[#6D28D9] to-[#9333EA] px-6 py-2 text-xs font-semibold text-white shadow-lg hover:brightness-110 disabled:opacity-50 cursor-pointer"
              >
                {importing
                  ? "Mengimpor ke Neon..."
                  : `Import ${validRows.length} Tamu`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
