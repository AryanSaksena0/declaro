"use client";

import { useMemo, useState } from "react";
import { AVAILABLE_LANGUAGES } from "@/app/lib/languages";
import { US_STATES } from "@/app/lib/usStates";
import { stateName, type UiStrings } from "@/app/lib/strings";
import { CheckIcon, SearchIcon } from "./icons";
import { Flag } from "./Flag";

/** Multilingual so it makes sense before anyone has picked a language. */
export const MULTILINGUAL_SEARCH = "Search · Buscar · 搜索 · Tìm · بحث · Chèche · 검색";

export function SearchField({ value, onChange, label, autoFocus }: { value: string; onChange: (v: string) => void; label: string; autoFocus?: boolean }) {
  return (
    <label className="flex items-center gap-2.5 rounded-2xl border border-line-strong bg-surface px-4 py-3.5 shadow-sm focus-within:border-accent">
      <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        autoFocus={autoFocus}
        className="w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}

/** Big tappable tiles: flag + the language's own name. */
export function LanguageGrid({ selected, onPick, searchLabel, exclude = [] }: { selected: string | null; onPick: (code: string) => void; searchLabel: string; exclude?: string[] }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return AVAILABLE_LANGUAGES.filter((l) => !exclude.includes(l.code)).filter(
      (l) => !s || l.name.toLowerCase().includes(s) || l.nativeName.toLowerCase().includes(s),
    );
  }, [q, exclude]);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={q} onChange={setQ} label={searchLabel} />
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {list.map((l) => {
          const active = l.code === selected;
          return (
            <li key={l.code}>
              <button
                type="button"
                onClick={() => onPick(l.code)}
                className={`flex h-full w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition active:scale-[0.98] ${active ? "border-ink bg-surface shadow-sm" : "border-line bg-surface/60 hover:border-line-strong hover:bg-surface"}`}
              >
                <Flag code={l.flag} className="h-6 w-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-medium text-ink">
                    <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                  </span>
                  {l.nativeName !== l.name && <span className="block truncate text-[12px] text-muted">{l.name}</span>}
                </span>
                {active && <CheckIcon className="h-5 w-5 shrink-0 text-ink" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StateList({ t, selected, onPick, lang, exclude }: { t: UiStrings; selected: string | null; onPick: (code: string | null) => void; lang: string; exclude?: string | null }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return US_STATES.map((st) => ({ ...st, label: stateName(t, st.code) }))
      .filter((st) => st.code !== exclude)
      .filter((st) => !s || st.label.toLowerCase().includes(s) || st.name.toLowerCase().includes(s) || st.code.toLowerCase() === s)
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  }, [q, t, lang, exclude]);

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={q} onChange={setQ} label={t.search} />
      <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        {list.map((st) => {
          const active = st.code === selected;
          return (
            <li key={st.code} className="border-b border-line">
              <button type="button" onClick={() => onPick(st.code)} className="group flex w-full items-center justify-between gap-3 py-3.5 text-start">
                <span className={`text-[17px] ${active ? "font-semibold text-ink" : "text-ink group-hover:text-accent-ink"}`}>{st.label}</span>
                <span className="flex items-center gap-2">
                  <span className="rounded-md bg-paper-2 px-1.5 py-0.5 text-[12px] font-medium tabular-nums text-muted" dir="ltr">{st.code}</span>
                  {active && <CheckIcon className="h-5 w-5 text-accent-ink" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => onPick(null)} className="self-start py-2 text-[15px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink">
        {t.stateUnknown}
      </button>
    </div>
  );
}
