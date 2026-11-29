"use client";

import { useEffect, useRef } from "react";
import greetings from "@/app/lib/i18n/greetings.json";
import { AVAILABLE_LANGUAGES, LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { Flag } from "./Flag";
import { CheckIcon, CloseIcon } from "./icons";

/** The languages most people in the US ask in: shown first, as big buttons. */
const COMMON = ["en", "es", "zh", "vi", "tl", "ar", "ht", "ko"].filter((c) => AVAILABLE_LANGUAGES.some((l) => l.code === c));

/** Everything else, A to Z by its English name, as a light list. */
const REST = AVAILABLE_LANGUAGES.filter((l) => !COMMON.includes(l.code)).sort((a, b) => a.name.localeCompare(b.name, "en"));

/** "Choose your language", written in each ready language. */
const PHRASES = Object.entries(greetings as Record<string, string>)
  .filter(([code]) => LANGUAGE_BY_CODE[code])
  .map(([code, text]) => ({ code, text, lang: LANGUAGE_BY_CODE[code] }));

type Props = {
  open: boolean;
  title: string;
  selected: string;
  onPick: (code: string) => void;
  onClose: () => void;
  closeLabel: string;
};

/**
 * The language card. It pops up by itself a moment after each visit starts,
 * and opens from the Language button any time.
 */
export function LanguagePicker({ open, title, selected, onPick, onClose, closeLabel }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  // The same words in a few other languages, most-needed first (English included when it isn't the title).
  const others = PHRASES.filter((p) => p.code !== selected).slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="fade-in absolute inset-0 bg-navy/70 backdrop-blur-[3px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-title"
        tabIndex={-1}
        style={{ outline: "none" }}
        className="sheet-in relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[22px] bg-paper text-ink shadow-[0_-20px_60px_rgba(0,0,0,0.35)] sm:max-h-[86svh] sm:max-w-[780px] sm:rounded-[22px] sm:shadow-[0_40px_100px_rgba(0,0,0,0.45)]"
      >
        {/* "Choose your language": big and still in the current language, then the same words in other languages. */}
        <div className="relative shrink-0 bg-navy px-5 pb-6 pt-5 text-white sm:px-7 sm:pb-7 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="language-title" className="pt-1 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[40px]">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          {/* Whole phrases only; whatever doesn't fit on one or two lines is left out, never cut mid-phrase. */}
          <ul className="mt-3 flex max-h-[52px] flex-wrap gap-x-4 overflow-hidden text-[15px] font-medium leading-[26px] text-white/60 sm:max-h-[26px] sm:text-[16px]">
            {others.map((p) => (
              <li key={p.code} lang={p.code} dir={p.lang.rtl ? "rtl" : "ltr"} className="whitespace-nowrap">
                {p.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="thin-scroll overflow-y-auto px-4 pb-[max(env(safe-area-inset-bottom),20px)] pt-4 sm:px-6 sm:pb-6 sm:pt-5">
          {/* The most common languages: big and easy to hit. */}
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {COMMON.map((code) => {
              const l = LANGUAGE_BY_CODE[code];
              const active = code === selected;
              return (
                <li key={code}>
                  <button
                    type="button"
                    onClick={() => onPick(code)}
                    aria-pressed={active}
                    className={`flex h-full w-full items-center gap-3 rounded-[12px] px-3.5 py-3 text-start transition ${
                      active ? "bg-navy text-white" : "bg-mist text-ink hover:bg-line"
                    }`}
                  >
                    <Flag code={l.flag} className="h-5 w-[30px]" />
                    <span className="min-w-0 flex-1 text-[17px] font-bold leading-tight">
                      <span lang={code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                    </span>
                    {active && <CheckIcon className="h-5 w-5 shrink-0 text-amber" />}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Everything else, A to Z: a quiet list, no boxes. */}
          <div className="mt-6 flex items-center gap-3" aria-hidden>
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-muted">A–Z</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-2 sm:grid-cols-3">
            {REST.map((l) => {
              const active = l.code === selected;
              return (
                <li key={l.code}>
                  <button
                    type="button"
                    onClick={() => onPick(l.code)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-2.5 rounded-[8px] px-2 py-2 text-start transition ${active ? "bg-navy text-white" : "text-ink hover:bg-mist"}`}
                  >
                    <Flag code={l.flag} className="h-3.5 w-5 opacity-90" />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"} className="text-[15px] font-semibold">{l.nativeName}</span>
                      {l.nativeName !== l.name && (
                        <span className={`block truncate text-[12px] ${active ? "text-white/65" : "text-muted"}`}>{l.name}</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
