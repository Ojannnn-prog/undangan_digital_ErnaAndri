import { scryptSync, timingSafeEqual } from "node:crypto";

export function verifyFamilyPassword(plainPassword: string): boolean {
  const stored = process.env.FAMILY_ACCESS_PASSWORD_HASH;
  if (!stored || !stored.includes(":")) return false;

  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;

  try {
    const derived = scryptSync(plainPassword, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
