"use client";

import { useState } from "react";
import { fill, stateName, type UiStrings } from "@/app/lib/strings";
import type { ConversationApi } from "@/app/lib/useConversation";
import { MicButton } from "./MicButton";
import {
  ArrowIcon, BasketIcon, CheckIcon, CoinsIcon, HomeIcon, InfoIcon, LockIcon, PassportIcon, ShieldIcon, WorkIcon,
} from "./icons";

type Props = {
  t: UiStrings;
  state: string | null;
  convo: ConversationApi;
  header: React.ReactNode;
  onPrivacy: () => void;
};

export function Landing({ t, state, convo, header, onPrivacy }: Props) {
  const [draft, setDraft] = useState("");

  const questions = [
    { icon: PassportIcon, topic: t.topicImmigration, ask: t.example1 },
    { icon: HomeIcon, topic: t.topicHousing, ask: t.example2 },
    { icon: WorkIcon, topic: t.topicWork, ask: t.example3 },
    { icon: ShieldIcon, topic: t.topicSafety, ask: t.example4 },
    { icon: BasketIcon, topic: t.topicBenefits, ask: t.example5 },
    { icon: CoinsIcon, topic: t.topicMoney, ask: t.example6 },
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || convo.busy) return;
    void convo.ask(draft, false);
    setDraft("");
  };

  return (
    <div className="min-h-svh">
      {/* ── Hero with the product in it ──────────────────────────────────── */}
      <section className="bg-navy text-white">
        <div className="border-b border-white/10">{header}</div>

        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 pb-14 pt-8 sm:px-6 sm:pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-x-16 lg:gap-y-8 lg:pb-24 lg:pt-20">
          <div className="fade-up lg:self-end">
            <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-amber">{t.eyebrow}</p>
            <h1 className="mt-4 font-display text-[40px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[72px]">
              <span className="block">{t.heroTitle1}</span>
              <span className="block text-white/55">{t.heroTitle2}</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/75 sm:text-[20px]">
              {state ? fill(t.heroBody, { state: stateName(t, state) }) : t.heroBodyNoState}
            </p>
          </div>

          {/* The Ask panel: talk or type, right here. */}
          <div className="fade-up rounded-[18px] bg-navy-2 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.35)] ring-1 ring-white/10 sm:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2 className="whitespace-nowrap font-display text-[22px] font-bold tracking-[-0.01em]">{t.askTitle}</h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/60">
                <LockIcon className="h-4 w-4" />
                {t.notSaved}
              </span>
            </div>

            <div className="flex flex-col items-center py-7 sm:py-9">
              <MicButton convo={convo} size="hero" label={convo.status} />
              <p className="mt-6 min-h-[1.5em] text-center text-[17px] font-semibold" aria-live="polite">{convo.status}</p>
            </div>

            <form onSubmit={submit} className="flex items-center gap-2 rounded-[12px] bg-white p-1.5 ps-4">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                placeholder={t.typePlaceholder}
                aria-label={t.typePlaceholder}
                className="min-w-0 flex-1 bg-transparent py-2 text-[16px] text-ink outline-none placeholder:text-muted"
              />
              <button type="submit" disabled={!draft.trim() || !!convo.busy} aria-label={t.send} className="grid h-11 w-11 shrink-0 place-items-center rounded-[9px] bg-navy text-white transition hover:bg-navy-3 disabled:opacity-35 rtl:rotate-180">
                <ArrowIcon className="h-5 w-5" />
              </button>
            </form>

            {convo.error && (
              <p role="alert" className="mt-4 flex items-start gap-2 rounded-[10px] bg-red-wash px-4 py-3 text-[15px] font-medium leading-snug text-red">
                <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
                {convo.error}
              </p>
            )}
          </div>

            <ul className="grid max-w-lg grid-cols-2 self-start lg:col-start-1 lg:row-start-2 gap-x-6 gap-y-2.5 text-[15px] font-medium text-white/85">
              {[t.trustFree, t.trustNoAccount, t.trustNothingSaved, t.trustStates].map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <CheckIcon className="h-4 w-4 shrink-0 text-amber" />
                  {x}
                </li>
              ))}
            </ul>
        </div>
      </section>

      {/* ── Common questions: tap one to ask ─────────────────────────────── */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
        <h2 className="font-display text-[34px] font-bold tracking-[-0.025em] text-ink sm:text-[44px]">{t.topicsTitle}</h2>
        <ul className="mt-8 grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-12">
          {questions.map(({ icon: Icon, topic, ask }) => (
            <li key={topic} className="border-b border-line">
              <button
                type="button"
                disabled={!!convo.busy}
                onClick={() => void convo.ask(ask, false)}
                className="group flex w-full items-center gap-4 py-5 text-start transition disabled:opacity-50"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[12px] bg-mist text-navy transition group-hover:bg-navy group-hover:text-amber">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.1em] text-muted">{topic}</span>
                  <span className="mt-0.5 block text-[17px] font-semibold leading-snug text-ink">{ask}</span>
                </span>
                <ArrowIcon className="h-5 w-5 shrink-0 text-line-strong transition group-hover:translate-x-1 group-hover:text-navy rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="bg-mist">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
          <h2 className="font-display text-[34px] font-bold tracking-[-0.025em] text-ink sm:text-[44px]">{t.howTitle}</h2>
          <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              [t.how1Title, t.how1Body],
              [t.how2Title, t.how2Body],
              [t.how3Title, t.how3Body],
            ].map(([title, body], i) => (
              <li key={title} className="rounded-[16px] bg-paper p-7 ring-1 ring-line">
                <span className="font-display text-[15px] font-bold tabular-nums tracking-[0.06em] text-amber-deep">0{i + 1}</span>
                <h3 className="mt-3 font-display text-[24px] font-bold tracking-[-0.015em] text-ink">{title}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Privacy ──────────────────────────────────────────────────────── */}
      <section className="bg-navy text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 className="font-display text-[38px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[52px]">{t.privacyBandTitle}</h2>
            <button type="button" onClick={onPrivacy} className="mt-7 inline-flex items-center gap-2 rounded-[10px] bg-amber px-5 py-3 text-[16px] font-bold text-navy transition hover:bg-amber-deep">
              {t.privacyTitle}
              <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {[t.privacyBand1, t.privacyBand2, t.privacyBand3].map((p) => (
              <li key={p} className="flex items-start gap-4 py-5">
                <CheckIcon className="mt-0.5 h-6 w-6 shrink-0 text-amber" />
                <span className="text-[18px] font-medium leading-snug">{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <footer className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-8 text-[14px] leading-relaxed text-white/55 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="max-w-2xl">{t.disclaimer}</p>
            <p className="font-semibold text-amber">{t.emergencyNote}</p>
          </div>
        </footer>
      </section>
    </div>
  );
}
