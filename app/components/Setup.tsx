"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { fill, stateName, type UiStrings } from "@/app/lib/strings";
import { loadStrings } from "@/app/lib/useUiStrings";
import greetings from "@/app/lib/i18n/greetings.json";
import { LanguageGrid, MULTILINGUAL_SEARCH, StateList } from "./Pickers";
import { Flag } from "./Flag";
import { ChevronIcon, LockIcon, Wordmark } from "./icons";

type Props = {
  t: UiStrings;
  ready: boolean;
  language: string | null;
  onLanguage: (code: string) => void;
  onDone: (state: string | null) => void;
};

const GREETING_ORDER = ["en", "es", "zh", "vi", "ar", "tl", "fr", "ht", "ko", "ru", "pt", "hi", "uk", "fa", "so", "am", "bn", "ur"];

/** "Choose your language", cycling through many languages so anyone recognizes it. */
function RotatingPrompt() {
  const lines = GREETING_ORDER.map((c) => ({ code: c, text: (greetings as Record<string, string>)[c] })).filter((l) => l.text);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), 2200);
    return () => clearInterval(id);
  }, [lines.length]);
  const line = lines[i] ?? { code: "en", text: "Choose your language" };
  const rtl = LANGUAGE_BY_CODE[line.code]?.rtl;
  return (
    <h1 className="relative h-[2.4em] overflow-hidden font-serif text-[32px] leading-[1.2] tracking-[-0.01em] text-ink sm:text-[46px]" aria-label="Choose your language">
      <span key={line.code} lang={line.code} dir={rtl ? "rtl" : "ltr"} className="rise absolute inset-x-0 bottom-0 block text-start" aria-hidden>
        {line.text}
      </span>
    </h1>
  );
}

/** First visit: pick a language (instantly obvious), then a state. */
export function Setup({ t, ready, language, onLanguage, onDone }: Props) {
  const [step, setStep] = useState<"language" | "state">(language ? "state" : "language");
  const [suggested, setSuggested] = useState<{ code: string; cont: string } | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Suggest the browser's language, with "Continue" written in that language.
  useEffect(() => {
    const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
    const code = nav.startsWith("zh-hk") || nav.startsWith("zh-tw") || nav.startsWith("yue") ? "yue" : nav.split("-")[0] === "fil" ? "tl" : nav.split("-")[0];
    if (!LANGUAGE_BY_CODE[code] || !(code in greetings)) return;
    void loadStrings(code).then((s) => setSuggested({ code, cont: s.continue }));
  }, []);

  // Suggest the state from the connection's approximate region (not stored).
  useEffect(() => {
    if (step !== "state") return;
    let cancelled = false;
    fetch("/api/where")
      .then((r) => r.json())
      .then((d: { state?: string | null }) => {
        if (!cancelled && d?.state) setGuess(d.state);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [step]);

  const pick = (code: string) => {
    onLanguage(code);
    setStep("state");
    window.scrollTo({ top: 0 });
  };

  const quick = suggested && suggested.code !== "en" ? [suggested.code, "en"] : ["en"];

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-5 pb-10 pt-6 sm:px-8 sm:pt-8">
      <header className="flex items-center justify-between">
        <Wordmark />
        {step === "state" && ready && (
          <span className="hidden items-center gap-1.5 text-[13px] text-muted sm:inline-flex">
            <LockIcon className="h-4 w-4" />
            {t.noAccount}
          </span>
        )}
      </header>

      {step === "language" ? (
        <section className="mt-12 sm:mt-16">
          <RotatingPrompt />
          <div className="mt-8 flex flex-col gap-3">
            {quick.map((code) => {
              const l = LANGUAGE_BY_CODE[code];
              const cont = code === "en" ? "Continue" : suggested?.cont ?? "";
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => pick(code)}
                  className="group flex items-center gap-4 rounded-2xl bg-ink px-5 py-4 text-start text-paper shadow-[0_10px_30px_rgba(20,35,61,0.18)] transition active:scale-[0.99] first:py-5"
                >
                  <Flag code={l.flag} className="h-8 w-12" />
                  <span className="flex-1">
                    <span lang={code} dir={l.rtl ? "rtl" : "ltr"} className="block text-[22px] font-semibold leading-tight">{l.nativeName}</span>
                    {cont && <span lang={code} className="block text-[14px] text-paper/70">{cont}</span>}
                  </span>
                  <ChevronIcon className="h-6 w-6 text-paper/80 transition group-hover:translate-x-0.5" />
                </button>
              );
            })}
          </div>
          <div className="mt-10">
            <LanguageGrid selected={language} onPick={pick} searchLabel={MULTILINGUAL_SEARCH} exclude={quick} />
          </div>
        </section>
      ) : !ready ? (
        <div className="grid flex-1 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-ink" aria-label="Loading" />
        </div>
      ) : (
        <section className="rise mt-10 sm:mt-14">
          <h1 className="font-serif text-[32px] leading-[1.15] tracking-[-0.01em] text-ink sm:text-[42px]">{t.setupStateTitle}</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-2">{t.setupStateHint}</p>

          {guess && !showList ? (
            <div className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <p className="text-[20px] font-semibold text-ink">{fill(t.stateGuess, { state: stateName(t, guess) })}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => onDone(guess)} className="rounded-full bg-ink px-6 py-3 text-[16px] font-semibold text-paper transition active:scale-[0.98]">
                  {t.yes}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowList(true);
                    setTimeout(() => listRef.current?.querySelector("input")?.focus(), 50);
                  }}
                  className="rounded-full border border-line-strong px-5 py-3 text-[16px] font-medium text-ink"
                >
                  {t.chooseAnother}
                </button>
              </div>
            </div>
          ) : null}

          {(!guess || showList) && (
            <div className="mt-8" ref={listRef}>
              <StateList t={t} selected={null} lang={language ?? "en"} onPick={(code) => onDone(code)} />
            </div>
          )}

          <button type="button" onClick={() => setStep("language")} className="mt-8 inline-flex items-center gap-2 text-[15px] text-ink-2 hover:text-ink">
            {language && <Flag code={LANGUAGE_BY_CODE[language]?.flag ?? ""} className="h-4 w-6" />}
            <span>← {t.back}</span>
          </button>
        </section>
      )}
    </main>
  );
}
