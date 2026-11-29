"use client";

import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import type { UiStrings } from "@/app/lib/strings";
import { Flag } from "./Flag";
import { ChevronDownIcon, PlusIcon, Wordmark } from "./icons";

/**
 * A labeled control that looks like a form field, so it's obvious it can be
 * changed: a small label on top ("Language") and the current value below.
 */
function Selector({ label, value, icon, onClick, wide }: { label: string; value: React.ReactNode; icon: React.ReactNode; onClick: () => void; wide?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex min-w-0 items-center gap-2.5 rounded-[10px] bg-paper px-3 py-1.5 text-start shadow-[0_1px_2px_rgba(10,26,51,0.06)] ring-1 ring-line-strong transition hover:ring-navy/50 ${wide ? "flex-1" : ""}`}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</span>
        <span className="block truncate text-[15px] font-semibold leading-tight text-ink">{value}</span>
      </span>
      <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted transition group-hover:text-ink" />
    </button>
  );
}

type SelectorProps = { t: UiStrings; language: string; onLanguage: () => void; wide?: boolean };

/** The language button. Labeled, with the flag, so anyone can find it. */
export function LanguageButton({ t, language, onLanguage, wide }: SelectorProps) {
  const lang = LANGUAGE_BY_CODE[language] ?? LANGUAGE_BY_CODE.en;
  return <Selector label={t.language} value={lang.nativeName} icon={<Flag code={lang.flag} className="h-[18px] w-[27px]" />} onClick={onLanguage} wide={wide} />;
}

type Props = SelectorProps & { onHome: () => void; onPrivacy: () => void; onNew?: () => void };

/** Top bar for the conversation screen. */
export function Header({ t, language, onHome, onLanguage, onPrivacy, onNew }: Props) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="flex h-16 items-center justify-between gap-3">
        <button type="button" onClick={onHome} aria-label="Declaro" className="rounded-[8px]">
          <Wordmark />
        </button>
        <nav className="flex items-center gap-2">
          <div className="hidden md:block">
            <LanguageButton t={t} language={language} onLanguage={onLanguage} />
          </div>
          <button type="button" onClick={onPrivacy} className="rounded-[10px] px-3 py-2 text-[15px] font-semibold text-ink-2 hover:bg-mist hover:text-ink">
            {t.privacy}
          </button>
          {onNew && (
            <button type="button" onClick={onNew} className="inline-flex items-center gap-1.5 rounded-[10px] bg-navy px-3.5 py-2 text-[15px] font-bold text-white transition hover:bg-navy-3">
              <PlusIcon className="h-4 w-4" />
              {t.newConversation}
            </button>
          )}
        </nav>
      </div>
      {/* On phones the language button gets its own full-width row, clearly labeled. */}
      <div className="flex pb-3 md:hidden">
        <LanguageButton t={t} language={language} onLanguage={onLanguage} wide />
      </div>
    </div>
  );
}
