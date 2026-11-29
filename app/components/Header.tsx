"use client";

import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { stateName, type UiStrings } from "@/app/lib/strings";
import { Flag } from "./Flag";
import { ChevronDownIcon, LockIcon, PinIcon, PlusIcon, Wordmark } from "./icons";

type Props = {
  t: UiStrings;
  language: string;
  state: string | null;
  onHome: () => void;
  onState: () => void;
  onLanguage: () => void;
  onPrivacy: () => void;
  onNew?: () => void;
};

function Chip({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/12 px-2.5 text-[15px] font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 sm:gap-2 sm:px-3"
    >
      {children}
    </button>
  );
}

/** Top bar on cobalt: brand, the two things that shape every answer (state, language), privacy. */
export function Header({ t, language, state, onHome, onState, onLanguage, onPrivacy, onNew }: Props) {
  const lang = LANGUAGE_BY_CODE[language] ?? LANGUAGE_BY_CODE.en;
  return (
    <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:px-6">
      <button type="button" onClick={onHome} aria-label="Declaro" className="rounded-full">
        <Wordmark dark />
      </button>
      <nav className="flex items-center gap-1 sm:gap-2">
        <Chip onClick={onState} label={t.state}>
          <PinIcon className="h-4 w-4 text-sun" />
          <span className="max-w-[9rem] truncate">
            <span className="sm:hidden" dir="ltr">{state ?? "US"}</span>
            <span className="hidden sm:inline">{state ? stateName(t, state) : t.yourState}</span>
          </span>
          <ChevronDownIcon className="hidden h-3.5 w-3.5 opacity-70 sm:block" />
        </Chip>
        <Chip onClick={onLanguage} label={t.language}>
          <Flag code={lang.flag} className="h-4 w-6" />
          <span className="hidden max-w-[8rem] truncate md:inline">{lang.nativeName}</span>
          <ChevronDownIcon className="hidden h-3.5 w-3.5 opacity-70 sm:block" />
        </Chip>
        <Chip onClick={onPrivacy} label={t.privacy}>
          <LockIcon className="h-4 w-4" />
          <span className="hidden lg:inline">{t.privacy}</span>
        </Chip>
        {onNew && (
          <button
            type="button"
            onClick={onNew}
            title={t.newConversation}
            aria-label={t.newConversation}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-sun px-3 text-[15px] font-bold text-night transition hover:bg-sun-deep sm:px-4"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">{t.newConversation}</span>
          </button>
        )}
      </nav>
    </div>
  );
}
