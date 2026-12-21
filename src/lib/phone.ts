export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

/**
 * Normalisasi nomor handphone Indonesia menjadi format E.164 tanpa '+' (mis. 6281234567890)
 * agar siap digunakan langsung pada endpoint `https://wa.me/62...`.
 */
export function normalizeIndonesianPhone(raw: string): PhoneValidationResult {
  const digitsOnly = String(raw ?? "").replace(/\D+/g, "");
  if (!digitsOnly) {
    return { valid: false, normalized: "", error: "Nomor HP wajib diisi" };
  }

  let normalized = digitsOnly;
  if (normalized.startsWith("0")) {
    normalized = "62" + normalized.slice(1);
  } else if (normalized.startsWith("8")) {
    normalized = "62" + normalized;
  } else if (normalized.startsWith("0062")) {
    normalized = "62" + normalized.slice(4);
  } else if (normalized.startsWith("620")) {
    normalized = "62" + normalized.slice(3);
  }

  if (normalized.length < 10 || normalized.length > 15) {
    return {
      valid: false,
      normalized,
      error: "Panjang nomor HP harus antara 10–15 digit",
    };
  }

  return { valid: true, normalized };
}

export function formatPhoneDisplay(normalized: string): string {
  if (!normalized) return "-";
  if (normalized.startsWith("62") && normalized.length >= 10) {
    const rest = normalized.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${normalized}`;
}

export function buildWaInviteUrl(phone62: string, message: string): string {
  return `https://wa.me/${encodeURIComponent(phone62)}?text=${encodeURIComponent(message)}`;
}

export function slugifyGuestName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
