"use client";

import { useEffect, useState } from "react";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { loadStrings } from "@/app/lib/useUiStrings";
import greetings from "@/app/lib/i18n/greetings.json";
import { LanguageGrid, MULTILINGUAL_SEARCH } from "./Pickers";
import { Flag } from "./Flag";
import { ArrowIcon, Wordmark } from "./icons";

const ORDER = ["en", "es", "zh", "vi", "ar", "tl", "fr", "ht", "ko", "ru", "pt", "hi", "uk", "fa", "so", "am", "bn", "ur", "sw", "ne"];

/** "Choose your language", cycling through many languages so anyone recognizes it. */
function RotatingPrompt() {
  const lines = ORDER.map((c) => ({ code: c, text: (greetings as Record<string, string>)[c] })).filter((l) => l.text);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), 2000);
    return () => clearInterval(id);
  }, [lines.length]);
  const line = lines[i] ?? { code: "en", text: "Choose your language" };
  return (
    <h1 className="relative h-[2.1em] overflow-hidden font-display text-[44px] font-extrabold leading-[1.02] tracking-[-0.035em] text-white sm:h-[1.1em] sm:text-[72px]" aria-label="Choose your language">
      <span key={line.code} lang={line.code} dir={LANGUAGE_BY_CODE[line.code]?.rtl ? "rtl" : "ltr"} className="rise absolute inset-x-0 bottom-0 block text-start" aria-hidden>
        {line.text}
      </span>
    </h1>
  );
}

/** First visit only: pick a language. Flags and native names make it obvious in any language. */
export function LanguageScreen({ onPick }: { onPick: (code: string) => void }) {
  const [suggested, setSuggested] = useState<{ code: string; cont: string } | null>(null);

  useEffect(() => {
    const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
    const base = nav.split("-")[0];
    const code = nav.startsWith("zh-hk") || nav.startsWith("zh-tw") || base === "yue" ? "yue" : base === "fil" ? "tl" : base;
    if (!LANGUAGE_BY_CODE[code] || !(code in greetings) || code === "en") return;
    void loadStrings(code).then((s) => setSuggested({ code, cont: s.continue }));
  }, []);

  const quick = suggested ? [suggested.code, "en"] : ["en"];

  return (
    <main className="relative min-h-svh overflow-hidden bg-cobalt">
      <span aria-hidden className="pointer-events-none absolute -bottom-[18vw] -right-[6vw] select-none font-display text-[70vw] font-extrabold leading-none text-white/[0.05] sm:text-[46vw]">§</span>
      <div className="relative mx-auto w-full max-w-5xl px-5 pb-16 pt-5 sm:px-6 sm:pt-6">
        <Wordmark dark />

        <section className="mt-12 sm:mt-20">
          <RotatingPrompt />
          <div className={`mt-8 grid gap-3 ${quick.length > 1 ? "sm:grid-cols-2" : "sm:max-w-md"}`}>
            {quick.map((code) => {
              const l = LANGUAGE_BY_CODE[code];
              const cont = code === "en" ? "Continue" : suggested?.cont ?? "";
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onPick(code)}
                  className="group flex items-center gap-4 rounded-[26px] bg-sun px-5 py-5 text-start text-night shadow-[0_16px_40px_rgba(8,18,80,0.35)] transition hover:bg-[#ffcd52] active:scale-[0.99]"
                >
                  <Flag code={l.flag} className="h-9 w-[54px]" />
                  <span className="min-w-0 flex-1">
                    <span lang={code} dir={l.rtl ? "rtl" : "ltr"} className="block truncate font-display text-[28px] font-extrabold leading-none tracking-[-0.02em]">{l.nativeName}</span>
                    <span lang={code} className="mt-1 block text-[15px] font-semibold text-night/70">{cont}</span>
                  </span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night text-sun transition group-hover:translate-x-0.5 rtl:rotate-180">
                    <ArrowIcon className="h-5 w-5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-12">
          <LanguageGrid selected={null} onPick={onPick} searchLabel={MULTILINGUAL_SEARCH} exclude={quick} dark />
        </section>
      </div>
    </main>
  );
}
