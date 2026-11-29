import { NextResponse } from "next/server";

/**
 * Headers for every API response: nothing a person says may be cached by the
 * browser, a proxy, or Vercel's CDN.
 */
export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
};

export function json<T>(body: T, init?: { status?: number }) {
  return NextResponse.json(body, { status: init?.status ?? 200, headers: NO_STORE_HEADERS });
}

// ── Rate limiting ────────────────────────────────────────────────────────────
// A small in-memory sliding window per client address. Serverless instances
// don't share memory, so this is a speed bump against scripted abuse (which
// would run up the API bill), not a hard guarantee. Addresses are hashed and
// only held for the length of the window; nothing is written anywhere.

const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

function clientKey(req: Request) {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  const ip = fwd.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  let h = 2166136261;
  for (let i = 0; i < ip.length; i++) h = Math.imul(h ^ ip.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

function overLimit(req: Request, route: string, perMinute: number) {
  const now = Date.now();
  const key = `${route}:${clientKey(req)}`;
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < WINDOW_MS)) buckets.delete(k);
  }
  return recent.length > perMinute;
}

// ── Same-site check ──────────────────────────────────────────────────────────
// Browsers always send Origin on cross-site POSTs. Rejecting foreign origins
// stops other websites from using Declaro's API (and its keys) from the browser.

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin navigations and server-to-server tests
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type GuardOptions = { route: string; perMinute: number; maxBytes: number };

/** Returns an error response to send, or null when the request may proceed. */
export function guard(req: Request, { route, perMinute, maxBytes }: GuardOptions) {
  if (!sameSite(req)) return json({ ok: false, error: "forbidden" }, { status: 403 });
  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > maxBytes) return json({ ok: false, error: "too_large" }, { status: 413 });
  if (overLimit(req, route, perMinute)) return json({ ok: false, error: "busy" }, { status: 429 });
  return null;
}
