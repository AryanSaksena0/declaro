"use client";

import { useMemo, useState } from "react";
import { US_STATES } from "@/app/lib/usStates";
import { stateName, type UiStrings } from "@/app/lib/strings";
import { SearchIcon } from "./icons";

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
