"use client";

import { useEffect, useState } from "react";
import { EN_STRINGS, STRINGS_VERSION, type UiStrings } from "./strings";
import { uiCache } from "./prefs";

/** Interface text in the chosen language, from Declaro's own server, cached on the device. */
export function useUiStrings(lang: string | null): { t: UiStrings; loading: boolean } {
  const [state, setState] = useState<{ lang: string; t: UiStrings }>({ lang: "en", t: EN_STRINGS });

  useEffect(() => {
    if (!lang || lang === "en") return;
    let cancelled = false;
    const cachedText = uiCache.get(lang, STRINGS_VERSION);
    if (cachedText) {
      try {
        const parsed = JSON.parse(cachedText) as UiStrings;
        queueMicrotask(() => {
          if (!cancelled) setState({ lang, t: { ...EN_STRINGS, ...parsed } });
        });
        return () => {
          cancelled = true;
        };
      } catch {
        /* fall through and refetch */
      }
    }
    fetch(`/api/ui-strings?lang=${encodeURIComponent(lang)}&v=${STRINGS_VERSION}`)
      .then((r) => r.json())
      .then((data: { ok?: boolean; strings?: UiStrings; fallback?: boolean }) => {
        if (cancelled || !data?.strings) return;
        if (!data.fallback) uiCache.set(lang, STRINGS_VERSION, JSON.stringify(data.strings));
        setState({ lang, t: { ...EN_STRINGS, ...data.strings } });
      })
      .catch(() => {
        if (!cancelled) setState({ lang, t: EN_STRINGS });
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  if (!lang || lang === "en") return { t: EN_STRINGS, loading: false };
  return { t: state.lang === lang ? state.t : EN_STRINGS, loading: state.lang !== lang };
}
