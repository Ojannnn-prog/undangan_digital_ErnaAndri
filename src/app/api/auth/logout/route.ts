import { NextResponse } from "next/server";
import { getSessionCookieOptions, isHttpsRequest } from "@/lib/auth";

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...getSessionCookieOptions(0, isHttpsRequest(request)),
    value: "",
  });
  return response;
}
