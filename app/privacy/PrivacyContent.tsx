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

  if (!lang || !ready) return <div className="min-h-svh bg-cream" />;

  return (
    <div lang={lang} dir={info?.rtl ? "rtl" : "ltr"}>
      <header className="bg-night text-white">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-4 sm:px-6">
          <Link href="/" aria-label="Declaro">
            <Wordmark dark />
          </Link>
          <Link href="/" className="rounded-full bg-white/12 px-4 py-2 text-[15px] font-semibold ring-1 ring-white/15 hover:bg-white/20">
            ← {t.back}
          </Link>
        </div>
        <div className="mx-auto w-full max-w-3xl px-5 pb-14 pt-8 sm:px-6">
          <h1 className="font-display text-[42px] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[58px]">{t.pp_title}</h1>
          <p className="mt-4 text-[14px] font-semibold text-sun">{t.pp_updated}</p>
        </div>
      </header>
    <main className="mx-auto w-full max-w-3xl px-5 pb-20 pt-10 sm:px-6">
      <p className="text-[18px] leading-relaxed text-ink-2">{t.pp_intro}</p>

      <h2 className="mt-14 font-display text-[30px] font-extrabold tracking-[-0.02em] text-ink">{t.pp_shortTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-cobalt">
        {[t.privacy1, t.privacy2, t.privacy3, t.privacy4, t.privacy5].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <h2 className="mt-14 font-display text-[30px] font-extrabold tracking-[-0.02em] text-ink">{t.pp_whereTitle}</h2>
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

      <h2 className="mt-14 font-display text-[30px] font-extrabold tracking-[-0.02em] text-ink">{t.pp_countTitle}</h2>
      <p className="mt-4 text-[17px] leading-relaxed text-ink-2">{t.pp_countIntro}</p>
      <ul className="mt-3 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-cobalt">
        <li>{t.pp_count1}</li>
        <li>{t.pp_count2}</li>
        <li>{t.pp_count3}</li>
      </ul>

      <h2 className="mt-14 font-display text-[30px] font-extrabold tracking-[-0.02em] text-ink">{t.pp_protectTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-cobalt">
        {[t.pp_protect1, t.pp_protect2, t.pp_protect3, t.pp_protect4, t.pp_protect5].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <h2 className="mt-14 font-display text-[30px] font-extrabold tracking-[-0.02em] text-ink">{t.pp_knowTitle}</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-cobalt">
        {[t.pp_know1, t.pp_know2, t.pp_know3, t.pp_know4].map((p) => <li key={p}>{p}</li>)}
      </ul>

      <p className="mt-12 border-t border-line pt-5 text-[13px] leading-relaxed text-muted" dir="ltr">
        OpenAI API data usage: platform.openai.com/docs/guides/your-data · Anthropic: anthropic.com/legal · Vercel Web Analytics: vercel.com/docs/analytics/privacy-policy
      </p>
    </main>
    </div>
  );
}
