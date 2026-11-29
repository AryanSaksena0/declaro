"use client";

import { useEffect, useRef, useState } from "react";
import { fill, stateName, type UiStrings } from "@/app/lib/strings";
import type { Answer, ConversationApi, DocumentKind, Resource } from "@/app/lib/useConversation";
import { MicButton } from "./MicButton";
import {
  AlertIcon, ArrowIcon, CheckIcon, DocumentIcon, ExternalIcon, InfoIcon, KeyboardIcon, MicIcon, PhoneIcon, SpeakerIcon,
  SpeakerOffIcon, StopIcon,
} from "./icons";

type Props = {
  t: UiStrings;
  convo: ConversationApi;
  header: React.ReactNode;
  readAloud: boolean;
  onReadAloud: (on: boolean) => void;
  onDocument: (kind: DocumentKind) => void;
};

/** The conversation, after the first question. Nothing here is saved anywhere. */
export function Conversation({ t, convo, header, readAloud, onReadAloud, onDocument }: Props) {
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [convo.turns.length, convo.busy]);

  useEffect(() => {
    if (mode === "text") inputRef.current?.focus();
  }, [mode]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (convo.busy || !draft.trim()) return;
    void convo.ask(draft, false);
    setDraft("");
  };

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 bg-navy shadow-[0_6px_24px_rgba(10,26,51,0.25)]">{header}</header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-64 pt-8 sm:px-6">
        <ol className="flex flex-col gap-8">
          {convo.turns.map((turn) => (
            <li key={turn.id} className="flex flex-col gap-4">
              <div className="fade-up flex justify-end">
                <p className="max-w-[85%] rounded-[14px] rounded-ee-[4px] bg-navy px-5 py-3.5 text-[17px] font-medium leading-snug text-white">
                  <span className="sr-only">{t.you}: </span>
                  {turn.question}
                </p>
              </div>
              {turn.status === "thinking" && (
                <div className="flex items-center gap-3 ps-2 text-[16px] font-semibold text-ink-2">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="dot h-2 w-2 rounded-full bg-navy" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </span>
                  {t.micThinking}
                </div>
              )}
              {turn.status === "done" && turn.answer && (
                <AnswerCard
                  t={t}
                  answer={turn.answer}
                  playing={convo.playing === turn.id}
                  onListen={() => (convo.playing === turn.id ? convo.stopAudio() : void convo.play(turn.id, turn.answer!.text))}
                  onDocument={onDocument}
                />
              )}
            </li>
          ))}
        </ol>
        <p className="mt-12 text-[13px] leading-relaxed text-muted">{t.disclaimer}</p>
        <div ref={bottomRef} />
      </main>

      {/* Dock */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 pt-3 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-[max(env(safe-area-inset-bottom),16px)] sm:px-6">
          {convo.error && (
            <p role="alert" className="mb-3 flex items-start gap-2 rounded-[10px] bg-red-wash px-4 py-3 text-[15px] font-medium leading-snug text-red">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {convo.error}
            </p>
          )}
          {mode === "voice" ? (
            <div className="flex flex-col items-center gap-2">
              <div className="flex w-full items-center justify-between">
                <DockButton onClick={() => setMode("text")} label={t.typeInstead} text={t.typeShort}>
                  <KeyboardIcon className="h-5 w-5" />
                </DockButton>
                <MicButton convo={convo} size="dock" label={convo.status} />
                <DockButton
                  onClick={() => {
                    if (readAloud) convo.stopAudio();
                    onReadAloud(!readAloud);
                  }}
                  label={t.readAloud}
                  text={readAloud ? t.soundOn : t.soundOff}
                  pressed={readAloud}
                >
                  {readAloud ? <SpeakerIcon className="h-5 w-5" /> : <SpeakerOffIcon className="h-5 w-5" />}
                </DockButton>
              </div>
              <p className="text-center text-[15px] font-semibold text-ink-2" aria-live="polite">{convo.status}</p>
            </div>
          ) : (
            <form onSubmit={submit} className="flex items-end gap-2 rounded-[14px] bg-paper p-2 ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-navy">
              <button type="button" onClick={() => setMode("voice")} aria-label={t.useVoice} title={t.useVoice} className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-mist text-ink">
                <MicIcon className="h-6 w-6" />
              </button>
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) submit(e);
                }}
                rows={1}
                placeholder={t.typePlaceholder}
                aria-label={t.typePlaceholder}
                className="max-h-36 min-h-[48px] flex-1 resize-none bg-transparent px-2 py-3 text-[17px] leading-snug text-ink outline-none placeholder:text-muted"
              />
              <button type="submit" disabled={!!convo.busy || !draft.trim()} aria-label={t.send} className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-navy text-white transition disabled:opacity-35 rtl:rotate-180">
                <ArrowIcon className="h-5 w-5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function DockButton({ onClick, label, text, children, pressed }: { onClick: () => void; label: string; text: string; children: React.ReactNode; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className="flex w-[84px] flex-col items-center gap-1 rounded-[12px] px-2 py-2 text-ink-2 transition hover:bg-mist hover:text-ink"
    >
      <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-mist text-ink">{children}</span>
      <span className="text-[13px] font-semibold">{text}</span>
    </button>
  );
}

/** The help link's name in the person's language, falling back to the server's English label. */
function resourceLabel(t: UiStrings, r: Resource) {
  const template = r.id ? (t as Record<string, string>)[`help_${r.id}`] : undefined;
  if (!template) return r.label;
  const vars = Object.fromEntries(Object.entries(r.vars ?? {}).map(([k, v]) => [k, k === "state" ? stateName(t, v) : v]));
  return fill(template, vars);
}

const DOC_LABEL: Record<DocumentKind, keyof UiStrings> = {
  rights_card: "docRightsCard",
  landlord_letter: "docLandlordLetter",
  benefits_appeal: "docBenefitsAppeal",
  small_claims: "docSmallClaims",
};

function AnswerCard({ t, answer, playing, onListen, onDocument }: { t: UiStrings; answer: Answer; playing: boolean; onListen: () => void; onDocument: (k: DocumentKind) => void }) {
  const note =
    answer.confidence === "high"
      ? { text: t.wellEstablished, cls: "bg-green-wash text-green", icon: CheckIcon }
      : answer.confidence === "low"
        ? { text: t.seeLawyer, cls: "bg-red-wash text-red", icon: AlertIcon }
        : { text: t.verifyLocally, cls: "bg-amber/20 text-ink", icon: InfoIcon };
  const NoteIcon = note.icon;

  return (
    <article className="fade-up overflow-hidden rounded-[16px] bg-paper ring-1 ring-line shadow-[0_8px_30px_rgba(10,26,51,0.06)]">
      {answer.emergency !== "none" && (
        <div className="flex items-center justify-between gap-3 bg-red px-5 py-4 text-white">
          <p className="flex items-start gap-2 text-[17px] font-bold leading-snug">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            {t.inDanger}
          </p>
          <a href="tel:911" className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] bg-white px-4 py-2 text-[16px] font-extrabold text-red">
            <PhoneIcon className="h-4 w-4" />
            911
          </a>
        </div>
      )}

      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-display text-[15px] font-bold text-ink">
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-[6px] bg-amber font-display text-[14px] font-bold text-navy">§</span>
            {t.declaro}
          </span>
          <button type="button" onClick={onListen} className="inline-flex items-center gap-2 rounded-[9px] px-3.5 py-2 text-[15px] font-bold text-navy ring-1 ring-line-strong transition hover:bg-mist">
            {playing ? <StopIcon className="h-4 w-4" /> : <SpeakerIcon className="h-5 w-5" />}
            {playing ? t.stop : t.listen}
          </button>
        </div>

        <p className="whitespace-pre-line text-[19px] leading-[1.65] text-ink sm:text-[20px]">{answer.text}</p>

        <p className={`mt-5 inline-flex items-start gap-2 rounded-[9px] px-3 py-2 text-[14px] font-semibold leading-snug ${note.cls}`}>
          <NoteIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {note.text}
        </p>

        {answer.document && (
          <div className="mt-5">
            <button type="button" onClick={() => onDocument(answer.document!)} className="inline-flex items-center gap-2 rounded-[10px] bg-navy px-5 py-3 text-[16px] font-bold text-white transition hover:bg-navy-3">
              <DocumentIcon className="h-5 w-5 text-amber" />
              {t.makeDocument}: {t[DOC_LABEL[answer.document]]}
            </button>
          </div>
        )}
      </div>

      {answer.resources.length > 0 && (
        <div className="border-t border-line bg-mist px-5 py-5 sm:px-7">
          <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-muted">{t.getHelp}</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {answer.resources.map((r) => (
              <li key={r.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[12px] bg-paper px-4 py-3 ring-1 ring-line">
                <span className="min-w-0 text-[16px] font-semibold leading-snug text-ink">
                  {resourceLabel(t, r)}
                  {r.sms && (
                    <span className="block text-[14px] font-medium text-muted">
                      {t.help_textHotline}: <span dir="ltr">{r.sms.keyword ? `${r.sms.keyword} → ${r.sms.number}` : r.sms.number}</span>
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-2" dir="ltr">
                  {r.phone && (
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 rounded-[9px] bg-navy px-3.5 py-2 text-[15px] font-bold tabular-nums text-white">
                      <PhoneIcon className="h-4 w-4" />
                      {r.phone}
                    </a>
                  )}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-[9px] bg-paper px-3.5 py-2 text-[15px] font-bold text-ink ring-1 ring-line-strong hover:ring-ink">
                      {t.visit}
                      <ExternalIcon className="h-4 w-4" />
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
