"use client";

import { useMemo, useState } from "react";
import { LANGUAGES } from "@/app/lib/languages";
import { US_STATES } from "@/app/lib/usStates";
import { CheckIcon, SearchIcon } from "./icons";

function SearchField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="flex items-center gap-2.5 rounded-xl border border-line-strong bg-surface px-3.5 py-3 focus-within:border-accent">
      <SearchIcon className="h-[18px] w-[18px] shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        className="w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}

export function LanguageList({ selected, onPick, searchLabel, suggested }: { selected: string | null; onPick: (code: string) => void; searchLabel: string; suggested?: string | null }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const filtered = s ? LANGUAGES.filter((l) => l.name.toLowerCase().includes(s) || l.nativeName.toLowerCase().includes(s)) : LANGUAGES;
    if (!s && suggested && suggested !== "en") {
      const hit = filtered.find((l) => l.code === suggested);
      if (hit) return [hit, ...filtered.filter((l) => l.code !== suggested)];
    }
    return filtered;
  }, [q, suggested]);

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={q} onChange={setQ} label={searchLabel} />
      <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        {list.map((l) => {
          const active = l.code === selected;
          return (
            <li key={l.code} className="border-b border-line">
              <button
                type="button"
                onClick={() => onPick(l.code)}
                className="group flex w-full items-center justify-between gap-3 py-3 text-start"
              >
                <span className="min-w-0">
                  <span className={`block truncate text-[17px] ${active ? "font-semibold text-ink" : "text-ink group-hover:text-accent-ink"}`}>
                    <span lang={l.code} dir={l.rtl ? "rtl" : "ltr"}>{l.nativeName}</span>
                  </span>
                  {l.nativeName !== l.name && <span className="block truncate text-[13px] text-muted">{l.name}</span>}
                </span>
                {active && <CheckIcon className="h-5 w-5 shrink-0 text-accent-ink" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StateList({ selected, onPick, searchLabel, unknownLabel }: { selected: string | null; onPick: (code: string | null) => void; searchLabel: string; unknownLabel: string }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? US_STATES.filter((st) => st.name.toLowerCase().includes(s) || st.code.toLowerCase() === s) : US_STATES;
  }, [q]);

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={q} onChange={setQ} label={searchLabel} />
      <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        {list.map((st) => {
          const active = st.code === selected;
          return (
            <li key={st.code} className="border-b border-line">
              <button type="button" onClick={() => onPick(st.code)} className="group flex w-full items-center justify-between gap-3 py-3 text-start">
                <span className={`text-[17px] ${active ? "font-semibold text-ink" : "text-ink group-hover:text-accent-ink"}`}>{st.name}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[13px] tabular-nums text-muted">{st.code}</span>
                  {active && <CheckIcon className="h-5 w-5 text-accent-ink" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => onPick(null)} className="self-start py-2 text-[15px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink">
        {unknownLabel}
      </button>
    </div>
  );
}
