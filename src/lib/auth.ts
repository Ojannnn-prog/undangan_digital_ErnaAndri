import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "vp_family_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 jam

export interface FamilySessionPayload {
  role: "family";
  operator: string;
  exp: number;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + "=".repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short in .env.");
  }
  return secret;
}

export async function signFamilySession(operator: string): Promise<string> {
  const secret = getAuthSecret();
  const payload: FamilySessionPayload = {
    role: "family",
    operator: operator.trim() || "Keluarga Mempelai",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const encodedPayload = toBase64Url(payloadBytes);

  const key = await getHmacKey(secret);
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encodedPayload)
  );
  const encodedSig = toBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

export async function verifyFamilySessionToken(
  token: string | undefined
): Promise<FamilySessionPayload | null> {
  if (!token || !token.includes(".")) return null;
  try {
    const secret = getAuthSecret();
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encodedPayload, encodedSig] = parts;

    const key = await getHmacKey(secret);
    const sigBytes = fromBase64Url(encodedSig);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(encodedPayload)
    );
    if (!isValid) return null;

    const jsonStr = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const parsed = JSON.parse(jsonStr) as FamilySessionPayload;
    if (
      parsed.role !== "family" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getFamilySession(): Promise<FamilySessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyFamilySessionToken(token);
}

export async function requireFamilySession(): Promise<FamilySessionPayload> {
  const session = await getFamilySession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export function isHttpsRequest(request: Request): boolean {
  const fwdProto = request.headers.get("x-forwarded-proto");
  if (fwdProto) {
    return fwdProto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.url.toLowerCase().startsWith("https://");
}

export function getSessionCookieOptions(
  maxAge = SESSION_TTL_SECONDS,
  secure = process.env.NODE_ENV === "production"
) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge,
  };
}
