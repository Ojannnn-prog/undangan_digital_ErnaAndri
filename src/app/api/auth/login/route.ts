import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSessionCookieOptions,
  isHttpsRequest,
  signFamilySession,
} from "@/lib/auth";
import { verifyFamilyPassword } from "@/lib/password";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username keluarga wajib diisi").max(128),
  password: z.string().min(1, "Kata sandi wajib diisi").max(128),
});

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan login. Silakan coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Input tidak valid." },
      { status: 400 }
    );
  }

  const isUsernameValid = verifyFamilyPassword(parsed.data.username);
  const isPasswordValid = verifyFamilyPassword(parsed.data.password);
  if (!isUsernameValid || !isPasswordValid) {
    recordFailedLogin(ip);
    return NextResponse.json(
      { error: "Username atau kata sandi keluarga tidak sesuai." },
      { status: 401 }
    );
  }

  resetLoginRateLimit(ip);
  const operatorLabel = "Erna & Andri";
  const token = await signFamilySession(operatorLabel);
  const response = NextResponse.json({
    ok: true,
    operator: operatorLabel,
  });
  response.cookies.set({
    ...getSessionCookieOptions(undefined, isHttpsRequest(request)),
    value: token,
  });
  return response;
}
