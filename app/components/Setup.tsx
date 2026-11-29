"use client";

import { useEffect, useState } from "react";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import type { UiStrings } from "@/app/lib/strings";
import { LanguageList, StateList } from "./Pickers";
import { LockIcon, Wordmark } from "./icons";

type Props = {
  t: UiStrings;
  language: string | null;
  onLanguage: (code: string) => void;
  onDone: (state: string | null) => void;
};

/** First visit: two quick choices, then straight into the conversation. */
export function Setup({ t, language, onLanguage, onDone }: Props) {
  const [step, setStep] = useState<1 | 2>(language ? 2 : 1);
  const [suggested, setSuggested] = useState<string | null>(null);

  useEffect(() => {
    const nav = (navigator.languages?.[0] ?? navigator.language ?? "").toLowerCase();
    const code = nav.startsWith("zh-hk") || nav.startsWith("yue") ? "yue" : nav.split("-")[0];
    if (code && LANGUAGE_BY_CODE[code]) queueMicrotask(() => setSuggested(code));
  }, []);

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-5 pb-10 pt-6 sm:px-8 sm:pt-10">
      <header className="flex items-center justify-between">
        <Wordmark />
        <span className="hidden items-center gap-1.5 text-[13px] text-muted sm:inline-flex">
          <LockIcon className="h-4 w-4" />
          {t.noAccount}
        </span>
      </header>

      <section className="mt-12 sm:mt-16">
        <p className="max-w-xl font-serif text-[30px] leading-[1.15] tracking-[-0.01em] text-ink sm:text-[40px]">{t.tagline}</p>
        <div className="mt-6 h-px w-16 bg-accent" />
      </section>

      <section className="mt-10 rise" key={step}>
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[20px] font-semibold text-ink">{step === 1 ? t.setupLanguageTitle : t.setupStateTitle}</h1>
          <span className="shrink-0 text-[13px] tabular-nums text-muted">{t.step.replace("{n}", String(step))}</span>
        </div>
        {step === 2 && <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-2">{t.setupStateHint}</p>}

        <div className="mt-5">
          {step === 1 ? (
            <LanguageList
              selected={language}
              suggested={suggested}
              searchLabel={t.search}
              onPick={(code) => {
                onLanguage(code);
                setStep(2);
              }}
            />
          ) : (
            <>
              <StateList selected={null} searchLabel={t.search} unknownLabel={t.stateUnknown} onPick={(code) => onDone(code)} />
              <button type="button" onClick={() => setStep(1)} className="mt-6 text-[15px] text-ink-2 hover:text-ink">
                ← {t.back}
              </button>
            </>
          )}
        </div>
      </section>

      <p className="mt-auto pt-12 text-[13px] leading-relaxed text-muted sm:hidden">
        <LockIcon className="-mt-0.5 me-1 inline h-4 w-4" />
        {t.noAccount}
      </p>
    </main>
  );
}
