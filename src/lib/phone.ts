export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

export interface TargetUrlValidationResult {
  valid: boolean;
  normalized: string;
  isWhatsAppGroupLink: boolean;
  supportsQueryText: boolean;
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

/**
 * Validasi & normalisasi tautan tujuan (link grup WhatsApp `chat.whatsapp.com/...`,
 * tautan `wa.me/...`, atau URL https/http valid lainnya).
 */
export function normalizeTargetUrl(raw: string): TargetUrlValidationResult {
  const trimmed = String(raw ?? "").trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: "",
      isWhatsAppGroupLink: false,
      supportsQueryText: false,
      error: "Link grup atau tautan tujuan wajib diisi",
    };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    return {
      valid: false,
      normalized: "",
      isWhatsAppGroupLink: false,
      supportsQueryText: false,
      error: "Format URL tidak valid. Contoh: https://chat.whatsapp.com/...",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      normalized: "",
      isWhatsAppGroupLink: false,
      supportsQueryText: false,
      error: "Tautan harus menggunakan protokol http:// atau https://",
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host.includes(".")) {
    return {
      valid: false,
      normalized: "",
      isWhatsAppGroupLink: false,
      supportsQueryText: false,
      error: "Domain tautan tidak valid",
    };
  }

  const isWhatsAppGroupLink = host === "chat.whatsapp.com";
  const supportsQueryText =
    host === "wa.me" ||
    host === "api.whatsapp.com" ||
    host === "web.whatsapp.com";

  return {
    valid: true,
    normalized: parsed.toString(),
    isWhatsAppGroupLink,
    supportsQueryText,
  };
}

export function formatPhoneDisplay(normalized: string | null | undefined): string {
  if (!normalized) return "-";
  if (normalized.startsWith("62") && normalized.length >= 10) {
    const rest = normalized.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${normalized}`;
}

export function formatTargetUrlDisplay(rawUrl: string | null | undefined): string {
  if (!rawUrl) return "-";
  try {
    const parsed = new URL(rawUrl);
    const shortPath =
      parsed.pathname.length > 18
        ? `${parsed.pathname.slice(0, 18)}...`
        : parsed.pathname === "/"
          ? ""
          : parsed.pathname;
    return `${parsed.hostname}${shortPath}`;
  } catch {
    return rawUrl;
  }
}

export function buildWaInviteUrl(phone62: string, message: string): string {
  return `https://wa.me/${encodeURIComponent(phone62)}?text=${encodeURIComponent(message)}`;
}

export function buildWaPickerInviteUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildWaGroupOrTargetUrl(
  targetUrl: string,
  message: string
): {
  url: string;
  shouldAutoCopy: boolean;
  supportsQueryText: boolean;
} {
  const checked = normalizeTargetUrl(targetUrl);
  if (!checked.valid) {
    return {
      url: targetUrl,
      shouldAutoCopy: true,
      supportsQueryText: false,
    };
  }

  if (checked.supportsQueryText) {
    try {
      const parsed = new URL(checked.normalized);
      parsed.searchParams.set("text", message);
      return {
        url: parsed.toString(),
        shouldAutoCopy: false,
        supportsQueryText: true,
      };
    } catch {
      // fall through
    }
  }

  return {
    url: checked.normalized,
    shouldAutoCopy: true,
    supportsQueryText: false,
  };
}

export function slugifyGuestName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
