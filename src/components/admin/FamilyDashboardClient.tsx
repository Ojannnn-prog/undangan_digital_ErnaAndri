"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogOut,
  MessageSquareHeart,
  Pencil,
  Plus,
  Search,
  Send,
  Settings2,
  Trash2,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";
import { WisteriaCornerSpray } from "@/components/motion/FloralOrnaments";
import type { GuestRecord, RsvpWishRecord } from "@/db/schema";
import {
  buildWaGroupOrTargetUrl,
  buildWaInviteUrl,
  buildWaPickerInviteUrl,
  formatPhoneDisplay,
  formatTargetUrlDisplay,
} from "@/lib/phone";
import { renderWaCaption } from "@/lib/wa-template";
import { DashboardCharts } from "./DashboardCharts";
import {
  downloadTemplateFile,
  ExcelImportModal,
} from "./ExcelImportModal";
import { GuestFormModal } from "./GuestFormModal";
import { WaTemplateEditor } from "./WaTemplateEditor";

interface FamilyDashboardClientProps {
  operator: string;
  initialGuests: GuestRecord[];
  initialWishes: RsvpWishRecord[];
  initialWaTemplate: string;
  fallbackSiteUrl: string;
}

type StatusFilter = "all" | "sent" | "unsent";

export function FamilyDashboardClient({
  operator,
  initialGuests,
  initialWishes,
  initialWaTemplate,
  fallbackSiteUrl,
}: FamilyDashboardClientProps) {
  const baseUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => fallbackSiteUrl
  );

  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [wishes, setWishes] = useState<RsvpWishRecord[]>(initialWishes);
  const [waTemplate, setWaTemplate] = useState<string>(initialWaTemplate);

  const [activeTab, setActiveTab] = useState<"guests" | "wishes">("guests");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestRecord | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [waNotice, setWaNotice] = useState<string | null>(null);

  const refreshData = async () => {
    try {
      const res = await fetch("/api/admin/guests", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        guests?: GuestRecord[];
        wishes?: RsvpWishRecord[];
        waTemplate?: string;
      };
      if (data.guests) setGuests(data.guests);
      if (data.wishes) setWishes(data.wishes);
      if (data.waTemplate) setWaTemplate(data.waTemplate);
    } catch {
      // ignore network error
    }
  };

  const uniqueGroups = useMemo(() => {
    const set = new Set(guests.map((g) => g.groupName || "Tamu Undangan"));
    return ["ALL", ...Array.from(set)];
  }, [guests]);

  const filteredGuests = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return guests.filter((g) => {
      if (statusFilter === "sent" && !g.waSent) return false;
      if (statusFilter === "unsent" && g.waSent) return false;
      if (groupFilter !== "ALL" && g.groupName !== groupFilter) return false;
      if (
        q &&
        !g.name.toLowerCase().includes(q) &&
        !g.phone.includes(q) &&
        !(g.targetUrl ?? "").toLowerCase().includes(q) &&
        !(g.groupName ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [guests, statusFilter, groupFilter, searchQuery]);

  const getPersonalLink = (guestName: string) =>
    `${baseUrl}/?to=${encodeURIComponent(guestName)}`;

  const handleCopyLink = async (guest: GuestRecord) => {
    try {
      await navigator.clipboard.writeText(getPersonalLink(guest.name));
      setCopiedId(guest.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleToggleWaStatus = async (guest: GuestRecord, targetStatus: boolean) => {
    setBusyId(guest.id);
    try {
      const res = await fetch(`/api/admin/guests/${guest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ waSent: targetStatus }),
      });
      if (res.ok) {
        const data = (await res.json()) as { guest?: GuestRecord };
        if (data.guest) {
          setGuests((prev) =>
            prev.map((item) => (item.id === guest.id ? data.guest! : item))
          );
        }
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteGuest = async (guest: GuestRecord) => {
    if (!window.confirm(`Hapus tamu "${guest.name}" dari daftar?`)) return;
    setBusyId(guest.id);
    try {
      const res = await fetch(`/api/admin/guests/${guest.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setGuests((prev) => prev.filter((g) => g.id !== guest.id));
        setSelectedIds((prev) => prev.filter((id) => id !== guest.id));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Hapus ${selectedIds.length} tamu terpilih dari database Neon?`
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/guests", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (res.ok) {
      setGuests((prev) => prev.filter((g) => !selectedIds.includes(g.id)));
      setSelectedIds([]);
    }
  };

  const showWaNotice = (msg: string) => {
    setWaNotice(msg);
    window.setTimeout(() => {
      setWaNotice((prev) => (prev === msg ? null : prev));
    }, 5500);
  };

  const handleGroupSend = async (
    guest: GuestRecord,
    caption: string,
    shouldAutoCopy: boolean
  ) => {
    if (shouldAutoCopy) {
      try {
        await navigator.clipboard.writeText(caption);
        showWaNotice(
          `Teks undangan untuk "${guest.name}" otomatis disalin ke clipboard. Tinggal Tempel (Paste / Ctrl+V) di chat grup WhatsApp!`
        );
      } catch {
        showWaNotice(
          `Tautan grup "${guest.name}" dibuka. Salin template pesan bila diperlukan.`
        );
      }
    }
    if (!guest.waSent) {
      void handleToggleWaStatus(guest, true);
    }
  };

  const handleExport = (format: "xlsx" | "csv") => {
    const exportData = filteredGuests.map((g, idx) => ({
      No: idx + 1,
      "Nama Tamu": g.name,
      "Tipe Target": g.targetType === "link" ? "Link Grup / Tautan" : "Nomor WA",
      "No HP": g.phone,
      "Link Grup / Tautan": g.targetUrl ?? "",
      Grup: g.groupName,
      Meja: g.tableNumber ?? "",
      Kursi: g.seatNumber ?? "",
      "Status Kirim WA": g.waSent ? "Sudah Dikirim" : "Belum Dikirim",
      "Waktu Kirim WA": g.waSentAt
        ? new Date(g.waSentAt).toLocaleString("id-ID")
        : "",
      Pengirim: g.waSentBy ?? "",
      "Link Undangan": getPersonalLink(g.name),
      Catatan: g.notes ?? "",
    }));

    const sheet = XLSX.utils.json_to_sheet(exportData);
    sheet["!cols"] = [
      { wch: 5 },
      { wch: 26 },
      { wch: 20 },
      { wch: 16 },
      { wch: 42 },
      { wch: 24 },
      { wch: 12 },
      { wch: 10 },
      { wch: 16 },
      { wch: 22 },
      { wch: 18 },
      { wch: 44 },
      { wch: 24 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Daftar Tamu");
    const suffix = statusFilter === "all" ? "semua" : statusFilter;
    if (format === "csv") {
      XLSX.writeFile(wb, `tamu-erna-andri-${suffix}.csv`, { bookType: "csv" });
    } else {
      XLSX.writeFile(wb, `tamu-erna-andri-${suffix}.xlsx`);
    }
  };

  const handleDeleteWish = async (wish: RsvpWishRecord) => {
    if (!window.confirm(`Hapus ucapan/RSVP dari "${wish.guestName}"?`)) return;
    setBusyId(wish.id);
    try {
      const res = await fetch(`/api/admin/wishes/${wish.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setWishes((prev) => prev.filter((item) => item.id !== wish.id));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.replace("/login");
  };

  const allFilteredSelected =
    filteredGuests.length > 0 &&
    filteredGuests.every((g) => selectedIds.includes(g.id));

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredGuests.map((g) => g.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredGuests.map((g) => g.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#240B3B] via-[#3B1266] to-[#240B3B] pb-16 text-purple-50">
      <WisteriaCornerSpray
        side="left"
        className="pointer-events-none fixed -top-3 -left-3 z-0 w-44 opacity-50"
      />
      <WisteriaCornerSpray
        side="right"
        className="pointer-events-none fixed -top-3 -right-3 z-0 w-44 opacity-50"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Luxury Top Header */}
        <header className="glass-violet mb-6 flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white/95 shadow-sm">
              <VioletButterflySvg size={34} palette="amethyst" flapDuration={1.8} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-script-royal text-3xl text-white sm:text-4xl">
                  Erna &amp; Andri
                </h1>
                <span className="rounded-full border border-purple-200 bg-white/95 px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-[#4C1D95] uppercase">
                  Family Suite
                </span>
              </div>
              <p className="text-xs text-purple-200/80">
                Masuk sebagai <strong className="text-white">{operator}</strong>{" "}
                • Sabtu, 02 Januari 2027 • Sumedang
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white px-4 py-2 text-xs font-semibold text-[#4C1D95] shadow-sm hover:bg-purple-50"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#5B21B6]" />
              <span>Lihat Undangan</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-950/50 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/60 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {/* Dashboard KPI & Charts */}
        <DashboardCharts guests={guests} wishes={wishes} />

        {/* Tab Switcher */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-purple-300/20 bg-[#1B092A]/90 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("guests")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === "guests"
                  ? "bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white shadow-md"
                  : "text-purple-200/80 hover:text-white"
              }`}
            >
              <span>Daftar Tamu &amp; Kirim WA ({guests.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("wishes")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === "wishes"
                  ? "bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white shadow-md"
                  : "text-purple-200/80 hover:text-white"
              }`}
            >
              <MessageSquareHeart className="h-3.5 w-3.5 text-white" />
              <span>RSVP &amp; Ucapan Tamu ({wishes.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Guest Management & WhatsApp Blast */}
        {activeTab === "guests" && (
          <div className="glass-violet mt-4 rounded-3xl p-5 sm:p-6">
            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-300/15 pb-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingGuest(null);
                    setGuestModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#4C1D95] shadow-lg hover:bg-purple-50 cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[#5B21B6]" />
                  <span>Tambah Tamu / Grup</span>
                </button>

                <button
                  type="button"
                  onClick={() => setImportModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-purple-950/70 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-900 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import Excel / CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadTemplateFile("xlsx")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-purple-950/60 px-3.5 py-2.5 text-xs font-medium text-purple-100 hover:bg-purple-900 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Template .xlsx</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-purple-950/60 px-3.5 py-2.5 text-xs font-medium text-purple-100 hover:bg-purple-900 cursor-pointer"
                >
                  <Settings2 className="h-3.5 w-3.5 text-purple-200" />
                  <span>Atur Caption WA</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExport("xlsx")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-950/40 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-900/50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("csv")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/25 bg-purple-950/50 px-3.5 py-2 text-xs font-medium text-purple-100 hover:bg-purple-900 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus ({selectedIds.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Search & Filters */}
            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: "all", label: `Semua (${guests.length})` },
                    {
                      key: "sent",
                      label: `Sudah Dikirim (${guests.filter((g) => g.waSent).length})`,
                    },
                    {
                      key: "unsent",
                      label: `Belum Dikirim (${guests.filter((g) => !g.waSent).length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      statusFilter === tab.key
                        ? "border border-white/60 bg-white text-[#4C1D95] font-semibold"
                        : "border border-purple-300/20 bg-purple-950/40 text-purple-200/80 hover:bg-purple-900/50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="rounded-xl border border-purple-300/25 bg-[#150720]/85 px-3 py-2 text-xs text-purple-100 focus:outline-none"
                >
                  {uniqueGroups.map((grp) => (
                    <option key={grp} value={grp}>
                      {grp === "ALL" ? "Semua Grup" : grp}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-purple-300/70" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, no HP, atau tautan..."
                    className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 py-2 pr-3 pl-9 text-xs text-white placeholder-purple-300/45 focus:border-white/60 focus:outline-none sm:w-56"
                  />
                </div>
              </div>
            </div>

            {waNotice && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-2.5 text-xs text-emerald-100">
                <span>{waNotice}</span>
                <button
                  type="button"
                  onClick={() => setWaNotice(null)}
                  className="shrink-0 text-[11px] font-semibold text-emerald-200 underline hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* Guest Table */}
            <div className="mt-5 overflow-x-auto rounded-2xl border border-purple-300/15">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-[#290F40] text-[11px] font-semibold tracking-wider text-purple-200 uppercase">
                  <tr>
                    <th className="w-9 px-3 py-3">
                      <input
                        type="checkbox"
                        checked={allFilteredSelected}
                        onChange={toggleSelectAllFiltered}
                        className="accent-purple-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-3 py-3">Nama Tamu &amp; Grup</th>
                    <th className="px-3 py-3">No. WA / Tautan Grup</th>
                    <th className="px-3 py-3">Meja / Kursi</th>
                    <th className="px-3 py-3">Status Pengiriman</th>
                    <th className="px-3 py-3 text-right">Aksi &amp; Kirim WA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-300/10 bg-[#170823]/75">
                  {filteredGuests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-10 text-center text-xs text-purple-200/70"
                      >
                        Tidak ada tamu yang cocok dengan filter saat ini.
                      </td>
                    </tr>
                  ) : (
                    filteredGuests.map((guest) => {
                      const isChecked = selectedIds.includes(guest.id);
                      const isBusy = busyId === guest.id;
                      const isLinkTarget =
                        guest.targetType === "link" && Boolean(guest.targetUrl);
                      const captionText = renderWaCaption(
                        waTemplate,
                        guest.name,
                        getPersonalLink(guest.name)
                      );
                      const groupTarget = isLinkTarget
                        ? buildWaGroupOrTargetUrl(
                            guest.targetUrl ?? "",
                            captionText
                          )
                        : null;
                      return (
                        <tr
                          key={guest.id}
                          className="transition-colors hover:bg-purple-900/25"
                        >
                          <td className="px-3 py-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() =>
                                setSelectedIds((prev) =>
                                  isChecked
                                    ? prev.filter((id) => id !== guest.id)
                                    : [...prev, guest.id]
                                )
                              }
                              className="accent-purple-500 cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-semibold text-white">
                              {guest.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-purple-200/75">
                              {guest.groupName}
                              {guest.notes ? ` • ${guest.notes}` : ""}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-mono whitespace-nowrap text-purple-100">
                            {isLinkTarget ? (
                              <div className="flex flex-col gap-1">
                                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-purple-300/35 bg-purple-800/60 px-2 py-0.5 font-sans text-[10px] font-semibold text-purple-100">
                                  <Link2 className="h-2.5 w-2.5" />
                                  Link Grup / Tautan
                                </span>
                                <span
                                  title={guest.targetUrl ?? undefined}
                                  className="max-w-[190px] truncate text-[11px] text-purple-200/85"
                                >
                                  {formatTargetUrlDisplay(guest.targetUrl)}
                                </span>
                              </div>
                            ) : (
                              formatPhoneDisplay(guest.phone)
                            )}
                          </td>
                          <td className="px-3 py-3 text-purple-200">
                            {guest.tableNumber || "-"}{" "}
                            {guest.seatNumber ? `(${guest.seatNumber})` : ""}
                          </td>
                          <td className="px-3 py-3">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleToggleWaStatus(guest, !guest.waSent)
                              }
                              title="Klik untuk ubah status secara manual"
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                                guest.waSent
                                  ? "border-emerald-400/35 bg-emerald-500/20 text-emerald-200"
                                  : "border-amber-300/35 bg-amber-500/15 text-amber-200"
                              }`}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>
                                {guest.waSent ? "Sudah Dikirim" : "Belum Dikirim"}
                              </span>
                            </button>
                            {guest.waSent && guest.waSentAt && (
                              <p className="mt-1 text-[10px] text-purple-300/65">
                                {new Date(guest.waSentAt).toLocaleDateString("id-ID", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}{" "}
                                {guest.waSentBy ? `• ${guest.waSentBy}` : ""}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              {isLinkTarget && groupTarget ? (
                                <>
                                  <a
                                    href={groupTarget.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() =>
                                      void handleGroupSend(
                                        guest,
                                        captionText,
                                        groupTarget.shouldAutoCopy
                                      )
                                    }
                                    title={
                                      groupTarget.shouldAutoCopy
                                        ? "Buka tautan grup & otomatis salin teks undangan"
                                        : "Buka tautan WhatsApp dengan teks template terisi"
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow hover:brightness-110 cursor-pointer"
                                  >
                                    <Send className="h-3 w-3" />
                                    <span>Kirim Grup</span>
                                  </a>
                                  <a
                                    href={buildWaPickerInviteUrl(captionText)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => {
                                      if (!guest.waSent) {
                                        void handleToggleWaStatus(guest, true);
                                      }
                                    }}
                                    title="Buka pemilih grup WhatsApp dengan teks template langsung terisi"
                                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-950/55 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                                  >
                                    <span>Picker WA</span>
                                  </a>
                                </>
                              ) : (
                                <a
                                  href={buildWaInviteUrl(guest.phone, captionText)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => {
                                    if (!guest.waSent) {
                                      void handleToggleWaStatus(guest, true);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow hover:brightness-110 cursor-pointer"
                                >
                                  <Send className="h-3 w-3" />
                                  <span>Kirim WA</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => handleCopyLink(guest)}
                                title="Salin link undangan tamu"
                                className="rounded-full border border-purple-300/25 bg-purple-950/60 p-1.5 text-purple-100 hover:bg-purple-800 cursor-pointer"
                              >
                                {copiedId === guest.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingGuest(guest);
                                  setGuestModalOpen(true);
                                }}
                                title="Edit tamu"
                                className="rounded-full border border-purple-300/25 bg-purple-950/60 p-1.5 text-white hover:bg-purple-800 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteGuest(guest)}
                                title="Hapus tamu"
                                className="rounded-full border border-rose-400/25 bg-rose-950/40 p-1.5 text-rose-200 hover:bg-rose-900/60 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: RSVP & Wishes Monitor */}
        {activeTab === "wishes" && (
          <div className="glass-violet mt-4 rounded-3xl p-5 sm:p-6">
            <h3 className="font-serif-editorial text-2xl font-semibold text-white">
              Daftar Ucapan &amp; Konfirmasi Kehadiran Tamu
            </h3>
            <p className="mt-1 text-xs text-purple-200/75">
              Seluruh RSVP yang dikirim tamu dari halaman undangan langsung tersimpan di Neon Postgres.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {wishes.length === 0 ? (
                <p className="col-span-full rounded-2xl border border-purple-300/15 bg-purple-950/40 p-6 text-center text-xs text-purple-200/70">
                  Belum ada ucapan atau konfirmasi RSVP yang masuk.
                </p>
              ) : (
                wishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-purple-300/20 bg-[#190825]/85 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {w.guestName}
                        </p>
                        <p className="text-[10px] text-purple-300/70">
                          {new Date(w.createdAt).toLocaleString("id-ID")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                            w.attendance === "hadir"
                              ? "border-emerald-400/35 bg-emerald-500/20 text-emerald-200"
                              : w.attendance === "tidak_hadir"
                                ? "border-rose-400/35 bg-rose-500/20 text-rose-200"
                                : "border-amber-400/35 bg-amber-500/20 text-amber-200"
                          }`}
                        >
                          {w.attendance.replace("_", " ")}
                          {w.attendance === "hadir" ? ` (${w.guestCount} org)` : ""}
                        </span>
                        <button
                          type="button"
                          disabled={busyId === w.id}
                          onClick={() => handleDeleteWish(w)}
                          title="Hapus ucapan"
                          className="rounded-full border border-rose-400/25 bg-rose-950/40 p-1.5 text-rose-200 hover:bg-rose-900/60 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-purple-100/90">
                      &ldquo;{w.message}&rdquo;
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <GuestFormModal
        key={editingGuest?.id ?? (guestModalOpen ? "new-open" : "new-closed")}
        open={guestModalOpen}
        editingGuest={editingGuest}
        onClose={() => setGuestModalOpen(false)}
        onSaved={refreshData}
      />

      <ExcelImportModal
        key={importModalOpen ? "import-open" : "import-closed"}
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImported={refreshData}
      />

      <WaTemplateEditor
        key={waTemplate}
        open={templateModalOpen}
        template={waTemplate}
        baseUrl={baseUrl}
        onClose={() => setTemplateModalOpen(false)}
        onSaved={(next) => setWaTemplate(next)}
      />
    </div>
  );
}
