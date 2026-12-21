"use client";

import type { AttendanceStatus, WishEntry } from "@/types/invitation";

const WISHES_STORAGE_KEY = "violet_papillon_wishes_v1";
const RSVP_STORAGE_KEY = "violet_papillon_my_rsvp_v1";
const WISHES_EVENT = "vp-wishes-updated";

export interface SavedMyRsvp {
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  updatedAt: string;
}

let cachedRaw: string | null = null;
let cachedParsed: WishEntry[] | null = null;

export function getStoredWishesSnapshot(fallback: WishEntry[]): WishEntry[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(WISHES_STORAGE_KEY);
    if (!raw) return fallback;
    if (raw === cachedRaw && cachedParsed) return cachedParsed;
    const parsed = JSON.parse(raw) as WishEntry[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      cachedRaw = raw;
      cachedParsed = parsed;
      return parsed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function subscribeWishes(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(WISHES_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(WISHES_EVENT, handler);
  };
}

export function saveStoredWishes(wishes: WishEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(wishes);
    cachedRaw = serialized;
    cachedParsed = wishes;
    window.localStorage.setItem(WISHES_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(WISHES_EVENT));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function saveMyRsvp(rsvp: SavedMyRsvp): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvp));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}
