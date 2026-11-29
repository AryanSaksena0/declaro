"use client";

import { useState } from "react";
import { fill, stateName, type UiStrings } from "@/app/lib/strings";
import type { ConversationApi } from "@/app/lib/useConversation";
import { MicButton } from "./MicButton";
import {
  ArrowIcon, BasketIcon, CheckIcon, CoinsIcon, HomeIcon, InfoIcon, KeyboardIcon, LockIcon, PassportIcon, ShieldIcon, WorkIcon,
} from "./icons";

type Props = {
  t: UiStrings;
  state: string | null;
  convo: ConversationApi;
  header: React.ReactNode;
  onPrivacy: () => void;
};

/** Real questions in the languages Declaro speaks. Decorative; the same thing is said in words above it. */
const VOICES = [
  { lang: "es", text: "¿Qué hago si me para ICE?" },
  { lang: "zh", text: "房东要赶我走，我该怎么办？" },
  { lang: "tl", text: "Hindi binayaran ang sahod ko." },
  { lang: "vi", text: "Chủ nhà đòi đuổi tôi đi." },
  { lang: "ar", text: "ما هي حقوقي إذا أوقفتني الشرطة؟" },
  { lang: "ht", text: "Mèt kay la vle mete m deyò." },
  { lang: "ko", text: "집주인이 나가라고 해요." },
  { lang: "en", text: "Can they take my kids if I'm deported?" },
  { lang: "pt", text: "Meu chefe não me pagou." },
  { lang: "ru", text: "Меня остановила полиция. Какие у меня права?" },
  { lang: "so", text: "Ma heli karaa caawimaad sharci oo bilaash ah?" },
  { lang: "uk", text: "Мене виселяють. Що робити?" },
];

export function Landing({ t, state, convo, header, onPrivacy }: Props) {
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");

  const topics = [
    { icon: PassportIcon, title: t.topicImmigration, ask: t.example1, tone: "bg-cobalt text-white" },
    { icon: HomeIcon, title: t.topicHousing, ask: t.example2, tone: "bg-sun text-night" },
    { icon: WorkIcon, title: t.topicWork, ask: t.example3, tone: "bg-mint text-white" },
    { icon: ShieldIcon, title: t.topicSafety, ask: t.example4, tone: "bg-coral text-white" },
    { icon: BasketIcon, title: t.topicBenefits, ask: t.example5, tone: "bg-teal text-white" },
    { icon: CoinsIcon, title: t.topicMoney, ask: t.example6, tone: "bg-night text-sun" },
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || convo.busy) return;
    void convo.ask(draft, false);
    setDraft("");
  };

  return (
    <div className="min-h-svh">
      {/* ── Hero: the product itself ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cobalt text-white">
        <span aria-hidden className="pointer-events-none absolute -right-[8vw] -top-[14vw] select-none font-display text-[62vw] font-extrabold leading-none text-white/[0.05] sm:text-[44vw] rtl:-left-[8vw] rtl:right-auto">
          §
        </span>
        <div className="relative">{header}</div>

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-[1.2fr_0.8fr] lg:pb-24 lg:pt-16">
          <div>
            <p className="rise inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-[14px] font-bold text-sun ring-1 ring-white/15">
              <LockIcon className="h-4 w-4" />
              {t.heroBadge}
            </p>
            <h1 className="rise rise-1 mt-6 font-display text-[46px] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-[72px] lg:text-[84px]">
              <span className="block">{t.heroTitle1}</span>
              <span className="block text-sun">{t.heroTitle2}</span>
            </h1>
            <p className="rise rise-2 mt-6 max-w-xl text-[18px] leading-relaxed text-white/85 sm:text-[21px]">
              {state ? fill(t.heroBody, { state: stateName(t, state) }) : t.heroBodyNoState}
            </p>
          </div>

          <div className="rise rise-3 flex flex-col items-center text-center">
            <MicButton convo={convo} size="hero" label={convo.status} />
            <p className="mt-8 min-h-[1.5em] text-[19px] font-bold" aria-live="polite">{convo.status}</p>

            {typing ? (
              <form onSubmit={submit} className="mt-4 flex w-full max-w-md items-center gap-2 rounded-full bg-white p-1.5 ps-5 shadow-[0_10px_30px_rgba(8,18,80,0.3)]">
                <input
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                  placeholder={t.typePlaceholder}
                  aria-label={t.typePlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted"
                />
                <button type="submit" disabled={!draft.trim() || !!convo.busy} aria-label={t.send} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cobalt text-white transition disabled:opacity-40 rtl:rotate-180">
                  <ArrowIcon className="h-5 w-5" />
                </button>
              </form>
            ) : (
              <button type="button" onClick={() => setTyping(true)} className="mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[16px] font-semibold text-white/85 underline decoration-white/30 underline-offset-4 hover:text-white">
                <KeyboardIcon className="h-5 w-5" />
                {t.orType}
              </button>
            )}

            {convo.error && (
              <p role="alert" className="mt-4 flex max-w-md items-start gap-2 rounded-2xl bg-white px-4 py-3 text-start text-[15px] font-medium leading-snug text-coral-ink">
                <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
                {convo.error}
              </p>
            )}
          </div>
        </div>

        {/* Questions in many languages, drifting by */}
        <div aria-hidden className="relative overflow-hidden border-t border-white/10 bg-cobalt-deep py-4">
          <div className="marquee flex w-max gap-3" dir="ltr">
            {[...VOICES, ...VOICES].map((v, i) => (
              <span key={i} lang={v.lang} className="whitespace-nowrap rounded-full bg-white/10 px-4 py-2 text-[15px] font-medium text-white/85">
                {v.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Topics: tap one to ask ───────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <h2 className="font-display text-[38px] font-extrabold leading-none tracking-[-0.03em] text-ink sm:text-[52px]">{t.topicsTitle}</h2>
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map(({ icon: Icon, title, ask, tone }) => (
            <li key={title}>
              <button
                type="button"
                disabled={!!convo.busy}
                onClick={() => void convo.ask(ask, false)}
                className="group flex h-full w-full flex-col items-start gap-4 rounded-[28px] border-2 border-line bg-card p-5 text-start transition hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_14px_30px_rgba(11,18,48,0.08)] disabled:opacity-60"
              >
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tone}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-display text-[23px] font-bold leading-tight tracking-[-0.01em] text-ink">{title}</span>
                <span className="mt-auto flex w-full items-end justify-between gap-3">
                  <span className="text-[16px] leading-snug text-ink-2">“{ask}”</span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-ink transition group-hover:bg-ink group-hover:text-white rtl:rotate-180">
                    <ArrowIcon className="h-4 w-4" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="bg-card">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <h2 className="font-display text-[38px] font-extrabold leading-none tracking-[-0.03em] text-ink sm:text-[52px]">{t.howTitle}</h2>
          <ol className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
            {[
              [t.how1Title, t.how1Body],
              [t.how2Title, t.how2Body],
              [t.how3Title, t.how3Body],
            ].map(([title, body], i) => (
              <li key={title} className="border-t-4 border-ink pt-5">
                <span className="font-display text-[64px] font-extrabold leading-none tracking-[-0.04em] text-cobalt">{i + 1}</span>
                <h3 className="mt-3 font-display text-[26px] font-bold tracking-[-0.01em] text-ink">{title}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Privacy ──────────────────────────────────────────────────────── */}
      <section className="bg-night text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-[44px] font-extrabold leading-[0.95] tracking-[-0.035em] sm:text-[60px]">{t.privacyBandTitle}</h2>
            <button type="button" onClick={onPrivacy} className="mt-6 inline-flex items-center gap-2 rounded-full bg-sun px-5 py-3 text-[16px] font-bold text-night transition hover:bg-sun-deep">
              {t.privacyTitle}
              <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
          <ul className="flex flex-col gap-4">
            {[t.privacyBand1, t.privacyBand2, t.privacyBand3].map((p) => (
              <li key={p} className="flex items-start gap-4 rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun text-night">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <span className="pt-1 text-[18px] font-semibold leading-snug">{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <footer className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-[14px] leading-relaxed text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="max-w-2xl">{t.disclaimer}</p>
            <p className="font-bold text-sun">{t.emergencyNote}</p>
          </div>
        </footer>
      </section>
    </div>
  );
}
