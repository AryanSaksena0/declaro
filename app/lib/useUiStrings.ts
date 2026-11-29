"use client";

import { useEffect, useState } from "react";
import { EN_STRINGS, STRINGS_VERSION, type UiStrings } from "./strings";

const cache = new Map<string, UiStrings>([["en", EN_STRINGS]]);
const pending = new Map<string, Promise<UiStrings>>();

/** Loads a pre-translated bundle from /i18n (a static file on Declaro's own site). */
export function loadStrings(lang: string): Promise<UiStrings> {
  const hit = cache.get(lang);
  if (hit) return Promise.resolve(hit);
  const inflight = pending.get(lang);
  if (inflight) return inflight;
  const p = fetch(`/i18n/${encodeURIComponent(lang)}.json?v=${STRINGS_VERSION}`)
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((data: Partial<UiStrings>) => {
      const merged = { ...EN_STRINGS, ...data } as UiStrings;
      cache.set(lang, merged);
      pending.delete(lang);
      return merged;
    });
  pending.set(lang, p);
  return p;
}

/** Interface text in the chosen language. `ready` is false until it has loaded. */
export function useUiStrings(lang: string | null): { t: UiStrings; ready: boolean } {
  const code = lang ?? "en";
  const [loaded, setLoaded] = useState<{ code: string; t: UiStrings } | null>(() => (cache.has(code) ? { code, t: cache.get(code)! } : null));

  useEffect(() => {
    let cancelled = false;
    void loadStrings(code).then((t) => {
      if (!cancelled) setLoaded({ code, t });
    });
    return () => {
      cancelled = true;
    };
  }, [code]);

  if (loaded?.code === code) return { t: loaded.t, ready: true };
  const cached = cache.get(code);
  return cached ? { t: cached, ready: true } : { t: EN_STRINGS, ready: false };
}
