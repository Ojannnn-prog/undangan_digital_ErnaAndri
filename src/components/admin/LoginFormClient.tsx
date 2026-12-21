"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { VioletButterflySvg } from "@/components/motion/ButterflyFlight";

export function LoginFormClient({ nextPath }: { nextPath: string }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Login gagal. Periksa username & kata sandi Anda.");
        return;
      }
      window.location.replace(nextPath || "/keluarga");
    } catch {
      setError("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-violet relative w-full max-w-md overflow-hidden rounded-[2rem] p-7 sm:p-9">
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 animate-float-gentle">
          <VioletButterflySvg size={54} palette="gold-violet" flapDuration={1.1} />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white/95 px-3.5 py-1 text-[10px] font-bold tracking-[0.25em] text-[#4C1D95] uppercase shadow-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-[#6D28D9]" />
          Private Family Suite
        </span>
        <h1 className="mt-3 font-script-royal text-4xl text-white drop-shadow-sm sm:text-5xl">
          Erna &amp; Andri
        </h1>
        <p className="mt-1.5 text-xs text-purple-200/80">
          Portal khusus mempelai dan keluarga untuk mengelola daftar tamu,
          pengiriman WhatsApp, &amp; statistik undangan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-purple-200">
            Username Keluarga
          </label>
          <div className="relative">
            <UserCheck className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-purple-300/70" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username keluarga"
              className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 py-3 pr-4 pl-10 text-xs text-white placeholder-purple-300/40 focus:border-white/60 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-purple-200">
            Kata Sandi Keluarga
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-purple-300/70" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi keluarga"
              className="w-full rounded-xl border border-purple-300/25 bg-[#150720]/85 py-3 pr-11 pl-10 text-xs text-white placeholder-purple-300/40 focus:border-white/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle Password"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-purple-300/75 hover:text-white cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-2.5 text-center text-xs text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-white/50 bg-white py-3.5 text-xs font-bold tracking-wide text-[#4C1D95] shadow-[0_10px_30px_rgba(36,11,59,0.45)] transition hover:bg-purple-50 disabled:opacity-60 cursor-pointer"
        >
          <span>{loading ? "Memverifikasi Sesi..." : "Masuk ke Portal Keluarga"}</span>
        </button>
      </form>
    </div>
  );
}
