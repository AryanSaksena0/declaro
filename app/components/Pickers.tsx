"use client";

import { useMemo, useState } from "react";
import { AVAILABLE_LANGUAGES, LANGUAGES } from "@/app/lib/languages";
import { US_STATES } from "@/app/lib/usStates";
import { stateName, type UiStrings } from "@/app/lib/strings";
import { CheckIcon, SearchIcon } from "./icons";
import { Flag } from "./Flag";

/** Multilingual so it makes sense before anyone has picked a language. */
export const MULTILINGUAL_SEARCH = "Search · Buscar · 搜索 · Tìm · بحث · Chèche · 검색";

export function SearchField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex items-center gap-3 rounded-[12px] bg-paper px-4 py-3.5 ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-navy">
      <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => setValue(e, onChange)}
        placeholder={label}
        aria-label={label}
        className="w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}
const setValue = (e: React.ChangeEvent<HTMLInputElement>, fn: (v: string) => void) => fn(e.target.value);

const READY = new Set(AVAILABLE_LANGUAGES.map((l) => l.code));

/**
 * Every language as a tile: flag + its own name. Languages whose interface
 * translation isn't finished yet are shown but greyed out ("Soon").
 */
export function LanguageGrid({ selected, onPick, searchLabel, exclude = [], soonLabel = "Soon" }: { selected: string | null; onPick: (code: string) => void; searchLabel: string; exclude?: string[]; soonLabel?: string }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return LANGUAGES.filter((l) => !exclude.includes(l.code))
      .filter((l) => !s || l.name.toLowerCase().includes(s) || l.nativeName.toLowerCase().includes(s))
      .sort((a, b) => Number(READY.has(b.code)) - Number(READY.has(a.code)));
  }, [q, exclude]);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={q} onChange={setQ} label={searchLabel} />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((l) => {
          const active = l.code === selected;
          const ready = READY.has(l.code);
          return (
            <li key={l.code}>
              <button
                type="button"
                disabled={!ready}
                onClick={() => onPick(l.code)}
                className={`flex h-full w-full items-center gap-3 rounded-[12px] px-3.5 py-3 text-start transition ${
                  active ? "bg-navy text-white" : "bg-paper text-ink ring-1 ring-line hover:ring-2 hover:ring-navy"
                } disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:ring-1 disabled:hover:ring-line`}
              >
                <Flag code={l.flag} className="h-6 w-9" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-bold">
                    <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                  </span>
                  <span className={`block truncate text-[12px] ${active ? "text-white/65" : "text-muted"}`}>
                    {ready ? (l.nativeName !== l.name ? l.name : "\u00a0") : `${l.name} · ${soonLabel}`}
                  </span>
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
                className={`flex w-full items-center justify-between gap-2 rounded-[10px] px-3.5 py-3 text-start transition ${active ? "bg-navy text-white" : "bg-paper text-ink ring-1 ring-line hover:ring-2 hover:ring-navy"}`}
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
