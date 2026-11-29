"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadPrefs } from "@/app/lib/prefs";
import { useUiStrings } from "@/app/lib/useUiStrings";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { Wordmark } from "../components/icons";

const ROWS = [1, 2, 3, 4, 5, 6] as const;

export function PrivacyContent() {
  const [lang, setLang] = useState<string | null>(null);
  useEffect(() => {
    const saved = loadPrefs().language;
    queueMicrotask(() => setLang(saved && LANGUAGE_BY_CODE[saved] ? saved : "en"));
  }, []);
  const { t, ready } = useUiStrings(lang);
  const s = t as Record<string, string>;
  const info = LANGUAGE_BY_CODE[lang ?? "en"];

  if (!lang || !ready) return <div className="min-h-svh bg-paper" />;

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-20 pt-6 sm:px-6 sm:pt-10" lang={lang} dir={info?.rtl ? "rtl" : "ltr"}>
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Declaro">
          <Wordmark />
        </Link>
        <Link href="/" className="text-[14px] font-medium text-ink-2 hover:text-ink">
          ← {t.back}
        </Link>
      </header>

      <h1 className="mt-12 font-serif text-[36px] leading-[1.1] tracking-[-0.015em] text-ink">{t.pp_title}</h1>
      <p className="mt-3 text-[14px] text-muted">{t.pp_updated}</p>
      <p className="mt-8 text-[17px] leading-relaxed text-ink-2">{t.pp_intro}</p>

      <h2 className="mt-12 font-serif text-[26px] text-ink">{t.pp_shortTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        {[t.privacy1, t.privacy2, t.privacy3, t.privacy4, t.privacy5].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <h2 className="mt-12 font-serif text-[26px] text-ink">{t.pp_whereTitle}</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-t border-line text-[15px]">
          <thead>
            <tr className="border-b border-line text-[12px] uppercase tracking-[0.12em] text-muted">
              <th className="py-2 pe-4 text-start font-semibold">{t.pp_colWhat}</th>
              <th className="py-2 pe-4 text-start font-semibold">{t.pp_colWhere}</th>
              <th className="py-2 text-start font-semibold">{t.pp_colKept}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((n) => (
              <tr key={n} className="border-b border-line align-top">
                <td className="py-3 pe-4 font-medium text-ink">{s[`pp_r${n}What`]}</td>
                <td className="py-3 pe-4 text-ink-2">{s[`pp_r${n}Where`]}</td>
                <td className="py-3 text-ink-2">{s[`pp_r${n}Kept`]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 font-serif text-[26px] text-ink">{t.pp_countTitle}</h2>
      <p className="mt-4 text-[17px] leading-relaxed text-ink-2">{t.pp_countIntro}</p>
      <ul className="mt-3 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        <li>{t.pp_count1}</li>
        <li>{t.pp_count2}</li>
        <li>{t.pp_count3}</li>
      </ul>

      <h2 className="mt-12 font-serif text-[26px] text-ink">{t.pp_protectTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        {[t.pp_protect1, t.pp_protect2, t.pp_protect3, t.pp_protect4, t.pp_protect5].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <h2 className="mt-12 font-serif text-[26px] text-ink">{t.pp_knowTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        {[t.pp_know1, t.pp_know2, t.pp_know3, t.pp_know4].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <p className="mt-12 border-t border-line pt-5 text-[13px] leading-relaxed text-muted" dir="ltr">
        OpenAI API data usage: platform.openai.com/docs/guides/your-data · Anthropic: anthropic.com/legal · Vercel Web Analytics: vercel.com/docs/analytics/privacy-policy
      </p>
    </main>
  );
}
