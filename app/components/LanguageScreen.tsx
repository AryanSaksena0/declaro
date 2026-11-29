"use client";

import { useEffect, useState } from "react";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { loadStrings } from "@/app/lib/useUiStrings";
import greetings from "@/app/lib/i18n/greetings.json";
import { LanguageGrid, MULTILINGUAL_SEARCH } from "./Pickers";
import { Flag } from "./Flag";
import { ArrowIcon, Wordmark } from "./icons";

/** A short line anyone can recognize, before a language is chosen. */
const MULTILINGUAL = ["Elige tu idioma", "选择您的语言", "Chọn ngôn ngữ", "اختر لغتك", "Piliin ang wika", "Chwazi lang ou", "언어를 선택하세요", "Выберите язык"];

/** First visit only: pick a language. Every option shows its flag and its own name. */
export function LanguageScreen({ onPick }: { onPick: (code: string) => void }) {
  const [suggested, setSuggested] = useState<{ code: string; cont: string } | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
    const base = nav.split("-")[0];
    const code = nav.startsWith("zh-hk") || nav.startsWith("zh-tw") || base === "yue" ? "yue" : base === "fil" ? "tl" : base;
    if (!LANGUAGE_BY_CODE[code] || !(code in greetings) || code === "en") return;
    void loadStrings(code).then((s) => setSuggested({ code, cont: s.continue }));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % MULTILINGUAL.length), 1800);
    return () => clearInterval(id);
  }, []);

  const quick = suggested ? [suggested.code, "en"] : ["en"];

  return (
    <main className="min-h-svh bg-paper">
      <header className="bg-navy">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center px-5 sm:px-6">
          <Wordmark dark />
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 pb-16 pt-10 sm:px-6 sm:pt-14">
        <h1 className="font-display text-[40px] font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[56px]">Choose your language</h1>
        <p className="mt-3 h-8 overflow-hidden text-[22px] font-semibold text-muted" aria-hidden>
          <span key={i} className="fade-up block">{MULTILINGUAL[i]}</span>
        </p>

        <div className={`mt-8 grid gap-3 ${quick.length > 1 ? "sm:grid-cols-2" : "sm:max-w-md"}`}>
          {quick.map((code) => {
            const l = LANGUAGE_BY_CODE[code];
            const cont = code === "en" ? "Continue" : suggested?.cont ?? "";
            return (
              <button
                key={code}
                type="button"
                onClick={() => onPick(code)}
                className="group flex items-center gap-4 rounded-[14px] bg-navy px-5 py-4 text-start text-white transition hover:bg-navy-3"
              >
                <Flag code={l.flag} className="h-8 w-12" />
                <span className="min-w-0 flex-1">
                  <span lang={code} dir={l.rtl ? "rtl" : "ltr"} className="block truncate font-display text-[24px] font-bold leading-tight">{l.nativeName}</span>
                  <span lang={code} className="block text-[15px] font-medium text-white/65">{cont}</span>
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-amber text-navy transition group-hover:translate-x-0.5 rtl:rotate-180">
                  <ArrowIcon className="h-5 w-5" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-12">
          <LanguageGrid selected={null} onPick={onPick} searchLabel={MULTILINGUAL_SEARCH} exclude={quick} />
        </div>
      </div>
    </main>
  );
}
