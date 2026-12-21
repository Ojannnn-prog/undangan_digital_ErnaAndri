interface Bucket {
  failures: number;
  resetAt: number;
}

const MAX_FAILURES = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 menit

const globalForRateLimit = globalThis as unknown as {
  __loginRateLimit?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.__loginRateLimit ??
  (globalForRateLimit.__loginRateLimit = new Map<string, Bucket>());

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = buckets.get(ip);
  if (!entry) return { allowed: true, retryAfterSeconds: 0 };
  if (now > entry.resetAt) {
    buckets.delete(ip);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.failures >= MAX_FAILURES) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = buckets.get(ip);
  if (!entry || now > entry.resetAt) {
    buckets.set(ip, { failures: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.failures += 1;
  }
}

export function resetLoginRateLimit(ip: string): void {
  buckets.delete(ip);
}
