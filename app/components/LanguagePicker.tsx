"use client";

import { useEffect, useRef } from "react";
import greetings from "@/app/lib/i18n/greetings.json";
import { AVAILABLE_LANGUAGES, LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { Flag } from "./Flag";
import { CheckIcon, CloseIcon, Wordmark } from "./icons";

/** Every language that's ready, A to Z by its English name. */
const SORTED = [...AVAILABLE_LANGUAGES].sort((a, b) => a.name.localeCompare(b.name, "en"));

/** "Choose your language", written in each ready language. */
const PHRASES = Object.entries(greetings as Record<string, string>)
  .filter(([code]) => LANGUAGE_BY_CODE[code])
  .map(([code, text]) => ({ code, text, lang: LANGUAGE_BY_CODE[code] }));

type Props = {
  open: boolean;
  selected: string;
  onPick: (code: string) => void;
  onClose: () => void;
  closeLabel: string;
};

/**
 * The language card. It pops up by itself a moment after someone's first visit,
 * and opens from the Language button any time after that.
 */
export function LanguagePicker({ open, selected, onPick, onClose, closeLabel }: Props) {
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

  // The current language's phrase leads, then English, then the rest.
  const lead = [selected, "en"];
  const phrases = [...PHRASES].sort((a, b) => rank(lead, a.code) - rank(lead, b.code));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="fade-in absolute inset-0 bg-navy/70 backdrop-blur-[3px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={phrases.map((p) => p.text).slice(0, 2).join(" / ")}
        tabIndex={-1}
        style={{ outline: "none" }}
        className="sheet-in relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[22px] bg-paper text-ink shadow-[0_-20px_60px_rgba(0,0,0,0.35)] sm:max-h-[86svh] sm:max-w-[900px] sm:rounded-[22px] sm:shadow-[0_40px_100px_rgba(0,0,0,0.45)]"
      >
        {/* "Choose your language" in many languages, on one moving line. */}
        <div className="relative shrink-0 bg-navy pb-5 pt-5 text-white sm:pb-6 sm:pt-6">
          <div className="flex items-center justify-between px-5 sm:px-7">
            <Wordmark dark />
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="grid h-10 w-10 place-items-center rounded-[10px] bg-white/10 text-white transition hover:bg-white/20"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <div dir="ltr" aria-hidden className="ticker-mask mt-3 overflow-hidden">
            <div className="ticker flex w-max" style={{ animationDuration: `${phrases.length * 5}s` }}>
              {[0, 1].map((copy) => (
                <ul key={copy} className="flex shrink-0 items-center gap-10 pe-10 sm:gap-14 sm:pe-14">
                  {phrases.map((p) => (
                    <li key={p.code} className="flex shrink-0 items-center gap-3">
                      <Flag code={p.lang.flag} className="h-5 w-[30px] sm:h-6 sm:w-9" />
                      <span lang={p.code} dir={p.lang.rtl ? "rtl" : "ltr"} className="whitespace-nowrap font-display text-[26px] font-bold leading-[1.25] tracking-[-0.02em] sm:text-[34px]">
                        {p.text}
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>

        {/* Every language, A to Z, in rows and columns. */}
        <ul className="thin-scroll grid grid-cols-2 gap-2 overflow-y-auto p-4 pb-[max(env(safe-area-inset-bottom),16px)] sm:grid-cols-3 sm:gap-2.5 sm:p-6 md:grid-cols-4">
          {SORTED.map((l) => {
            const active = l.code === selected;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  onClick={() => onPick(l.code)}
                  aria-pressed={active}
                  className={`flex h-full min-h-[60px] w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-start transition ${
                    active ? "bg-navy text-white" : "bg-paper text-ink ring-1 ring-line hover:bg-mist hover:ring-navy/40"
                  }`}
                >
                  <Flag code={l.flag} className="h-5 w-[30px] sm:h-6 sm:w-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-bold leading-tight [overflow-wrap:anywhere]">
                      <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                    </span>
                    {l.nativeName !== l.name && (
                      <span className={`mt-0.5 block text-[12px] leading-tight ${active ? "text-white/65" : "text-muted"}`}>{l.name}</span>
                    )}
                  </span>
                  {active && <CheckIcon className="h-5 w-5 shrink-0 text-amber" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function rank(lead: string[], code: string) {
  const i = lead.indexOf(code);
  return i === -1 ? lead.length : i;
}
