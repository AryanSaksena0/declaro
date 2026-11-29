"use client";

import { useMemo, useState } from "react";
import { AVAILABLE_LANGUAGES } from "@/app/lib/languages";
import { US_STATES } from "@/app/lib/usStates";
import { stateName, type UiStrings } from "@/app/lib/strings";
import { CheckIcon, SearchIcon } from "./icons";
import { Flag } from "./Flag";

/** Multilingual so it makes sense before anyone has picked a language. */
export const MULTILINGUAL_SEARCH = "Search · Buscar · 搜索 · Tìm · بحث · Chèche · 검색";

export function SearchField({ value, onChange, label, dark }: { value: string; onChange: (v: string) => void; label: string; dark?: boolean }) {
  return (
    <label className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 ${dark ? "bg-white/12 text-white ring-1 ring-white/20 focus-within:ring-sun" : "bg-cream ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-cobalt"}`}>
      <SearchIcon className={`h-5 w-5 shrink-0 ${dark ? "text-white/70" : "text-muted"}`} />
      <input
        value={value}
        onChange={(e) => setValue(e, onChange)}
        placeholder={label}
        aria-label={label}
        className={`w-full bg-transparent text-[16px] outline-none ${dark ? "text-white placeholder:text-white/60" : "text-ink placeholder:text-muted"}`}
      />
    </label>
  );
}
const setValue = (e: React.ChangeEvent<HTMLInputElement>, fn: (v: string) => void) => fn(e.target.value);

/** Big tappable tiles: flag + the language's own name. */
export function LanguageGrid({ selected, onPick, searchLabel, exclude = [], dark }: { selected: string | null; onPick: (code: string) => void; searchLabel: string; exclude?: string[]; dark?: boolean }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return AVAILABLE_LANGUAGES.filter((l) => !exclude.includes(l.code)).filter(
      (l) => !s || l.name.toLowerCase().includes(s) || l.nativeName.toLowerCase().includes(s),
    );
  }, [q, exclude]);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={q} onChange={setQ} label={searchLabel} dark={dark} />
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((l) => {
          const active = l.code === selected;
          return (
            <li key={l.code}>
              <button
                type="button"
                onClick={() => onPick(l.code)}
                className={`flex h-full w-full items-center gap-3 rounded-2xl px-3.5 py-3.5 text-start transition active:scale-[0.98] ${
                  dark
                    ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/20"
                    : active
                      ? "bg-cobalt text-white"
                      : "bg-cream text-ink ring-1 ring-line hover:ring-ink"
                }`}
              >
                <Flag code={l.flag} className="h-6 w-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px] font-bold">
                    <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                  </span>
                  {l.nativeName !== l.name && <span className={`block truncate text-[12px] ${dark || active ? "text-white/65" : "text-muted"}`}>{l.name}</span>}
                </span>
                {active && <CheckIcon className="h-5 w-5 shrink-0" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StateList({ t, selected, onPick, lang }: { t: UiStrings; selected: string | null; onPick: (code: string | null) => void; lang: string }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return US_STATES.map((st) => ({ ...st, label: stateName(t, st.code) }))
      .filter((st) => !s || st.label.toLowerCase().includes(s) || st.name.toLowerCase().includes(s) || st.code.toLowerCase() === s)
      .sort((a, b) => a.label.localeCompare(b.label, lang));
  }, [q, t, lang]);

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={q} onChange={setQ} label={t.search} />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((st) => {
          const active = st.code === selected;
          return (
            <li key={st.code}>
              <button
                type="button"
                onClick={() => onPick(st.code)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-start transition ${active ? "bg-cobalt text-white" : "bg-cream text-ink ring-1 ring-line hover:ring-ink"}`}
              >
                <span className="truncate text-[16px] font-semibold">{st.label}</span>
                <span className={`text-[12px] font-bold tabular-nums ${active ? "text-white/70" : "text-muted"}`} dir="ltr">{st.code}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => onPick(null)} className="self-start py-2 text-[15px] font-semibold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink">
        {t.stateUnknown}
      </button>
    </div>
  );
}
