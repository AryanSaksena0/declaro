"use client";

import { useState } from "react";
import { fill, type UiStrings } from "@/app/lib/strings";
import type { ConversationApi } from "@/app/lib/useConversation";
import { AVAILABLE_LANGUAGES } from "@/app/lib/languages";
import { MicButton } from "./MicButton";
import { Selectors } from "./Header";
import { ArrowIcon, GlobeIcon, InfoIcon, Mark, ScaleIcon, ShieldIcon, SpeakerIcon, TextIcon } from "./icons";

type Props = {
  t: UiStrings;
  language: string;
  state: string | null;
  convo: ConversationApi;
  readAloud: boolean;
  onReadAloud: (on: boolean) => void;
  onLanguage: () => void;
  onState: () => void;
  onPrivacy: () => void;
};

/**
 * The home screen. On a computer it is one screen: the name, three things that
 * matter, and the place to talk. On a phone the same pieces stack in that order.
 */
export function Landing({ t, language, state, convo, readAloud, onReadAloud, onLanguage, onState, onPrivacy }: Props) {
  const [draft, setDraft] = useState("");

  const pillars = [
    { icon: ShieldIcon, title: t.pillarPrivateTitle, body: t.pillarPrivateBody },
    { icon: ScaleIcon, title: t.pillarLawTitle, body: t.pillarLawBody },
    { icon: GlobeIcon, title: t.pillarLanguageTitle, body: fill(t.pillarLanguageBody, { count: String(AVAILABLE_LANGUAGES.length) }) },
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || convo.busy) return;
    void convo.ask(draft, false);
    setDraft("");
  };

  const answers = (className: string) => (
    <AnswerChoice
      t={t}
      className={className}
      readAloud={readAloud}
      onChange={(on) => {
        if (!on) convo.stopAudio();
        onReadAloud(on);
      }}
    />
  );

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-navy text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_520px_at_50%_-8%,rgba(43,76,135,0.55),transparent_72%)]" />

      {/* Computer: language and state sit in the top corner. */}
      <div className="relative mx-auto hidden w-full max-w-6xl items-center justify-end gap-2 px-6 pt-5 md:flex">
        <Selectors t={t} language={language} state={state} onLanguage={onLanguage} onState={onState} />
        <button type="button" onClick={onPrivacy} className="rounded-[10px] px-3 py-2 text-[15px] font-semibold text-white/85 hover:bg-white/[0.07] hover:text-white">
          {t.privacy}
        </button>
      </div>

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-5 px-4 pb-6 pt-6 sm:px-6 md:gap-[clamp(28px,5.5vh,60px)] md:pb-8 md:pt-2">
        {/* Name and tag */}
        <header className="fade-up text-center">
          <h1 className="inline-flex items-center gap-[0.22em] font-display text-[52px] font-bold leading-none tracking-[-0.045em] sm:text-[72px] md:text-[clamp(72px,12vh,116px)]">
            <Mark className="h-[1.56em] w-[1.56em] rounded-[0.32em] text-[0.5em]" />
            Declaro
          </h1>
          <p className="mt-2.5 text-[17px] font-medium tracking-[0.01em] text-white/70 sm:mt-4 sm:text-[21px]">{t.tagline}</p>
        </header>

        {/* Phone: language and state as one horizontal bar under the name. */}
        <div className="flex gap-2 md:hidden">
          <Selectors t={t} language={language} state={state} onLanguage={onLanguage} onState={onState} wide />
        </div>

        {/* Three things that matter */}
        <ul className="fade-up grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-7 rtl:md:divide-x-reverse">
          {pillars.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-start gap-3.5 py-3 md:flex-col md:gap-3 md:px-8 md:py-0 md:first:ps-0 md:last:pe-0">
              <Icon className="mt-px h-5 w-5 shrink-0 text-amber md:mt-0 md:h-7 md:w-7" />
              <div className="min-w-0">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.015em] md:text-[24px]">{title}</h2>
                <p className="mt-0.5 text-[14px] leading-snug text-white/65 md:mt-1.5 md:text-[16px]">{body}</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Talk to Declaro */}
        <section aria-labelledby="talk-title" className="fade-up rounded-[20px] bg-paper p-5 text-ink shadow-[0_30px_80px_rgba(0,0,0,0.35)] sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <h2 id="talk-title" className="font-display text-[24px] font-bold leading-tight tracking-[-0.02em] sm:text-[26px]">{t.talkTitle}</h2>
            {answers("hidden sm:flex")}
          </div>

          <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)] sm:items-center sm:gap-7">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
              <MicButton convo={convo} size="panel" label={convo.status} />
              <div className="text-center sm:text-start">
                <p className="text-[18px] font-bold">{t.talkSpeak}</p>
                <p className="mt-0.5 min-h-[1.4em] text-[15px] font-medium leading-snug text-ink-2" aria-live="polite">{convo.status}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:flex-col sm:self-stretch" aria-hidden>
              <span className="h-px flex-1 bg-line sm:w-px" />
              <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-muted">{t.talkOr}</span>
              <span className="h-px flex-1 bg-line sm:w-px" />
            </div>

            <div>
              <p className="mb-2 hidden text-[18px] font-bold sm:block">{t.typeShort}</p>
              <form onSubmit={submit} className="flex items-center gap-2 rounded-[12px] bg-mist p-1.5 ps-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-navy">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                  placeholder={t.typePlaceholder}
                  aria-label={t.typePlaceholder}
                  enterKeyHint="send"
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] text-ink outline-none placeholder:text-muted"
                />
                <button type="submit" disabled={!draft.trim() || !!convo.busy} aria-label={t.send} className="grid h-11 w-11 shrink-0 place-items-center rounded-[9px] bg-navy text-white transition hover:bg-navy-3 disabled:opacity-30 rtl:rotate-180">
                  <ArrowIcon className="h-5 w-5" />
                </button>
              </form>
            </div>
          </div>

          {convo.error && (
            <p role="alert" className="mt-5 flex items-start gap-2 rounded-[10px] bg-red-wash px-4 py-3 text-[15px] font-medium leading-snug text-red">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {convo.error}
            </p>
          )}

          {answers("mt-5 flex border-t border-line pt-4 sm:hidden")}
        </section>
      </main>

      <footer className="relative mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 pb-[max(env(safe-area-inset-bottom),20px)] text-[13px] leading-relaxed text-white/45 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="max-w-2xl">{t.disclaimer}</p>
        <p className="flex shrink-0 items-center gap-4">
          <span className="font-semibold text-amber">{t.emergencyNote}</span>
          <button type="button" onClick={onPrivacy} className="font-semibold text-white/70 underline decoration-white/30 underline-offset-4 md:hidden">
            {t.privacy}
          </button>
        </p>
      </footer>
    </div>
  );
}

/** How answers come back: spoken out loud (and written), or written only. */
function AnswerChoice({ t, readAloud, onChange, className }: { t: UiStrings; readAloud: boolean; onChange: (on: boolean) => void; className: string }) {
  const options = [
    { on: true, label: t.answerVoice, icon: SpeakerIcon },
    { on: false, label: t.answerText, icon: TextIcon },
  ];
  return (
    <div className={`items-center gap-3 ${className}`}>
      <span className="shrink-0 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">{t.answersLabel}</span>
      <div role="radiogroup" aria-label={t.answersLabel} className="flex flex-1 rounded-[10px] bg-mist p-1 ring-1 ring-line sm:flex-none">
        {options.map(({ on, label, icon: Icon }) => {
          const active = readAloud === on;
          return (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(on)}
              className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[7px] px-3 py-1.5 text-[14px] font-semibold transition ${active ? "bg-navy text-white shadow-[0_2px_6px_rgba(10,26,51,0.25)]" : "text-ink-2 hover:text-ink"}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
