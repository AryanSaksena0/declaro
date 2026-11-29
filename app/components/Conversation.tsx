"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { STATE_BY_CODE } from "@/app/lib/usStates";
import { fill, stateName, type UiStrings } from "@/app/lib/strings";
import { useVoiceRecorder, type RecorderError } from "@/app/lib/useVoiceRecorder";
import { Sheet } from "./Sheet";
import { LanguageGrid, StateList } from "./Pickers";
import { Flag } from "./Flag";
import { DocumentSheet, type DocumentKind } from "./DocumentSheet";
import {
  AlertIcon, CheckIcon, ChevronDownIcon, ChevronIcon, DocumentIcon, ExternalIcon, InfoIcon, KeyboardIcon,
  LockIcon, MicIcon, PhoneIcon, RefreshIcon, SendIcon, SpeakerIcon, SpeakerOffIcon, StopIcon, Wordmark,
} from "./icons";

type Resource = { id?: string; vars?: Record<string, string>; label: string; phone?: string; sms?: { number: string; keyword?: string }; url?: string };
type Answer = {
  text: string;
  confidence: "high" | "medium" | "low";
  emergency: string;
  document: DocumentKind | null;
  resources: Resource[];
};
type Turn = { id: string; question: string; viaVoice: boolean; status: "thinking" | "done" | "error"; answer?: Answer };

type Props = {
  t: UiStrings;
  language: string;
  state: string | null;
  readAloud: boolean;
  onLanguage: (code: string) => void;
  onState: (code: string | null) => void;
  onReadAloud: (on: boolean) => void;
  onForget: () => void;
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export function Conversation({ t, language, state, readAloud, onLanguage, onState, onReadAloud, onForget }: Props) {
  const lang = LANGUAGE_BY_CODE[language] ?? LANGUAGE_BY_CODE.en;
  const stateInfo = state ? STATE_BY_CODE[state] : null;

  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState<null | "transcribing" | "answering">(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [draft, setDraft] = useState("");
  const [sheet, setSheet] = useState<null | "privacy" | "language" | "state">(null);
  const [doc, setDoc] = useState<DocumentKind | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const turnsRef = useRef<Turn[]>([]);
  useEffect(() => { turnsRef.current = turns; }, [turns]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrls = useRef(new Map<string, string>());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Audio ────────────────────────────────────────────────────────────────
  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(null);
  }, []);

  const play = useCallback(async (id: string, text: string) => {
    stopAudio();
    try {
      let url = audioUrls.current.get(id);
      if (!url) {
        const res = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
        if (!res.ok) return;
        url = URL.createObjectURL(await res.blob());
        audioUrls.current.set(id, url);
      }
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.src = url;
      audio.onended = () => setPlaying(null);
      setPlaying(id);
      await audio.play();
    } catch {
      setPlaying(null); // autoplay blocked: the Listen button still works
    }
  }, [stopAudio]);

  useEffect(() => {
    const urls = audioUrls.current;
    return () => {
      audioRef.current?.pause();
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // ── Asking ───────────────────────────────────────────────────────────────
  const errorFor = useCallback((code: string | undefined) => (code === "busy" ? t.errorBusy : t.errorGeneric), [t]);

  const ask = useCallback(async (question: string, viaVoice: boolean) => {
    const text = question.trim();
    if (!text) return;
    setError(null);
    const id = uid();
    const history = turnsRef.current
      .filter((x) => x.status === "done" && x.answer)
      .slice(-6)
      .map((x) => ({ user: x.question, assistant: x.answer!.text }));
    setTurns((prev) => [...prev, { id, question: text, viaVoice, status: "thinking" }]);
    setBusy("answering");
    try {
      const res = await fetch("/api/legal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: lang.code, state, history, viaVoice }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error ?? "failed");
      const answer: Answer = {
        text: data.text,
        confidence: data.confidence,
        emergency: data.emergency,
        document: data.document,
        resources: data.resources ?? [],
      };
      setTurns((prev) => prev.map((x) => (x.id === id ? { ...x, status: "done", answer } : x)));
      if (readAloud) void play(id, answer.text);
    } catch (e) {
      setTurns((prev) => prev.map((x) => (x.id === id ? { ...x, status: "error" } : x)));
      setError(errorFor(e instanceof Error ? e.message : undefined));
    } finally {
      setBusy(null);
    }
  }, [lang.code, state, readAloud, play, errorFor]);

  const onAudio = useCallback(async (blob: Blob) => {
    setError(null);
    setBusy("transcribing");
    try {
      const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
      const form = new FormData();
      form.append("audio", new File([blob], `speech.${ext}`, { type: blob.type || "audio/webm" }));
      form.append("language", lang.code);
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error ?? "failed");
      const text = String(data.text ?? "").trim();
      if (!text) {
        setBusy(null);
        setError(t.errorNoWords);
        return;
      }
      setBusy(null);
      await ask(text, true);
    } catch (e) {
      setBusy(null);
      setError(errorFor(e instanceof Error ? e.message : undefined));
    }
  }, [lang.code, ask, t, errorFor]);

  const recorder = useVoiceRecorder({
    onRecording: (blob) => void onAudio(blob),
    onError: (err: RecorderError) => {
      const map: Record<RecorderError, string> = {
        unsupported: t.errorMicUnsupported,
        denied: t.errorMicDenied,
        "no-sound": t.errorNoSound,
        "too-short": t.errorTooShort,
        failed: t.errorGeneric,
      };
      setError(map[err]);
      if (err === "unsupported" || err === "denied") setMode("text");
    },
  });
  const listening = recorder.state === "recording" || recorder.state === "starting";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, busy]);

  useEffect(() => {
    if (mode === "text") inputRef.current?.focus();
  }, [mode]);

  const newConversation = () => {
    recorder.cancel();
    stopAudio();
    audioUrls.current.forEach((u) => URL.revokeObjectURL(u));
    audioUrls.current.clear();
    setTurns([]);
    setError(null);
    setDraft("");
  };

  const submitDraft = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy || !draft.trim()) return;
    const text = draft;
    setDraft("");
    void ask(text, false);
  };

  const micHandlers = {
    ...recorder.pressHandlers,
    onPointerDown: (e: React.PointerEvent) => {
      stopAudio();
      recorder.pressHandlers.onPointerDown(e);
    },
  };

  const statusLine = busy === "transcribing" || busy === "answering" ? t.micThinking : listening ? t.micListening : t.micIdle;
  const conversationText = turns
    .filter((x) => x.answer)
    .map((x) => `Person: ${x.question}\nDeclaro: ${x.answer!.text}`)
    .join("\n\n");

  return (
    <div className="flex min-h-svh flex-col" dir={lang.rtl ? "rtl" : "ltr"} lang={lang.code}>
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Wordmark />
          <nav className="flex items-center gap-1 sm:gap-1.5">
            <HeaderButton onClick={() => setSheet("state")} label={t.state}>
              <span className="tabular-nums">{stateInfo ? stateInfo.code : "US"}</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-muted" />
            </HeaderButton>
            <HeaderButton onClick={() => setSheet("language")} label={t.language}>
              <Flag code={lang.flag} className="h-4 w-6" />
              <span className="hidden max-w-[7.5rem] truncate sm:inline">{lang.nativeName}</span>
              <ChevronDownIcon className="h-3.5 w-3.5 text-muted" />
            </HeaderButton>
            <HeaderButton onClick={() => setSheet("privacy")} label={t.privacy}>
              <LockIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{t.privacy}</span>
            </HeaderButton>
            {turns.length > 0 && (
              <HeaderButton onClick={newConversation} label={t.newConversation}>
                <RefreshIcon className="h-4 w-4" />
                <span className="hidden md:inline">{t.newConversation}</span>
              </HeaderButton>
            )}
          </nav>
        </div>
      </header>

      {/* Transcript */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-56 sm:px-6">
        {turns.length === 0 ? (
          <section className="rise pt-12 sm:pt-16">
            <h1 className="font-serif text-[36px] leading-[1.1] tracking-[-0.015em] text-ink sm:text-[44px]">{t.emptyTitle}</h1>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-ink-2">{t.emptyBody}</p>
            <p className="mt-10 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{t.examplesLabel}</p>
            <ul className="mt-2 border-t border-line">
              {[t.example1, t.example2, t.example3, t.example4, t.example5].map((ex) => (
                <li key={ex} className="border-b border-line">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => void ask(ex, false)}
                    className="group flex w-full items-center justify-between gap-4 py-4 text-start text-[17px] text-ink transition disabled:opacity-50"
                  >
                    <span className="group-hover:text-accent-ink">{ex}</span>
                    <ChevronIcon className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent-ink rtl:rotate-180" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <ol className="flex flex-col gap-9 pt-8">
            {turns.map((turn) => (
              <li key={turn.id} className="flex flex-col gap-5">
                <div className="rise flex justify-end">
                  <div className="max-w-[88%] rounded-2xl rounded-ee-md bg-paper-2 px-4 py-3 text-[16px] leading-relaxed text-ink">
                    <span className="sr-only">{t.you}: </span>
                    {turn.question}
                  </div>
                </div>
                {turn.status === "thinking" && (
                  <div className="flex items-center gap-2.5 text-[15px] text-muted">
                    <span className="breathe h-2 w-2 rounded-full bg-accent" />
                    {t.micThinking}
                  </div>
                )}
                {turn.status === "done" && turn.answer && (
                  <AnswerBlock
                    t={t}
                    answer={turn.answer}
                    playing={playing === turn.id}
                    onListen={() => (playing === turn.id ? stopAudio() : void play(turn.id, turn.answer!.text))}
                    onDocument={(k) => setDoc(k)}
                  />
                )}
              </li>
            ))}
          </ol>
        )}
        <p className="mt-14 border-t border-line pt-4 text-[13px] leading-relaxed text-muted">{t.disclaimer}</p>
        <div ref={bottomRef} />
      </main>

      {/* Dock */}
      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-paper from-70% to-paper/0 pt-8">
        <div className="mx-auto w-full max-w-2xl px-5 pb-[max(env(safe-area-inset-bottom),18px)] sm:px-6">
          {error && (
            <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-wash px-3.5 py-2.5 text-[14px] leading-snug text-danger">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          {mode === "voice" ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex w-full items-center justify-between">
                <DockButton onClick={() => setMode("text")} label={t.typeInstead}>
                  <KeyboardIcon className="h-5 w-5" />
                </DockButton>
                <div className="relative grid place-items-center">
                  <span
                    aria-hidden
                    className="absolute h-[84px] w-[84px] rounded-full bg-accent/25 transition-transform duration-75"
                    style={{ transform: `scale(${listening ? 1 + recorder.level * 0.45 : 0.9})`, opacity: listening ? 1 : 0 }}
                  />
                  <button
                    type="button"
                    disabled={!!busy}
                    aria-label={statusLine}
                    {...micHandlers}
                    onContextMenu={(e) => e.preventDefault()}
                    style={{ touchAction: "none", WebkitUserSelect: "none", userSelect: "none" }}
                    className={`relative grid h-[76px] w-[76px] place-items-center rounded-full shadow-[0_10px_30px_rgba(20,35,61,0.25)] transition active:scale-[0.97] disabled:cursor-wait ${listening ? "bg-accent text-ink" : "bg-ink text-paper"}`}
                  >
                    {busy ? (
                      <span className="h-7 w-7 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />
                    ) : listening ? (
                      <StopIcon className="h-7 w-7" />
                    ) : (
                      <MicIcon className="h-8 w-8" />
                    )}
                  </button>
                </div>
                <DockButton onClick={() => { if (readAloud) stopAudio(); onReadAloud(!readAloud); }} label={t.readAloud} pressed={readAloud}>
                  {readAloud ? <SpeakerIcon className="h-5 w-5" /> : <SpeakerOffIcon className="h-5 w-5" />}
                </DockButton>
              </div>
              <p className="text-center text-[14px] text-ink-2" aria-live="polite">{statusLine}</p>
            </div>
          ) : (
            <form onSubmit={submitDraft} className="flex items-end gap-2">
              <DockButton onClick={() => setMode("voice")} label={t.useVoice}>
                <MicIcon className="h-5 w-5" />
              </DockButton>
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) submitDraft(e);
                }}
                rows={1}
                placeholder={t.typePlaceholder}
                aria-label={t.typePlaceholder}
                className="max-h-36 min-h-[48px] flex-1 resize-none rounded-2xl border border-line-strong bg-surface px-4 py-3 text-[16px] leading-snug text-ink outline-none placeholder:text-muted focus:border-accent"
              />
              <button
                type="submit"
                disabled={!!busy || !draft.trim()}
                aria-label={t.send}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-paper transition disabled:opacity-40 rtl:rotate-180"
              >
                <SendIcon className="h-5 w-5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Sheets */}
      <Sheet open={sheet === "state"} onClose={() => setSheet(null)} title={t.setupStateTitle} closeLabel={t.close} wide>
        <p className="mb-4 text-[15px] text-ink-2">{t.setupStateHint}</p>
        <StateList t={t} lang={lang.code} selected={state} onPick={(code) => { onState(code); setSheet(null); }} />
      </Sheet>
      <Sheet open={sheet === "language"} onClose={() => setSheet(null)} title={t.chooseLanguage} closeLabel={t.close} wide>
        <LanguageGrid selected={language} searchLabel={t.search} onPick={(code) => { onLanguage(code); setSheet(null); }} />
      </Sheet>
      <Sheet open={sheet === "privacy"} onClose={() => setSheet(null)} title={t.privacyTitle} closeLabel={t.close}>
        <ul className="flex flex-col gap-4">
          {[t.privacy1, t.privacy2, t.privacy3, t.privacy4, t.privacy5].map((p) => (
            <li key={p} className="flex gap-3 text-[16px] leading-relaxed text-ink">
              <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-ok" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col items-start gap-3 border-t border-line pt-5">
          <a href="/privacy" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-accent-ink underline decoration-accent/40 underline-offset-4">
            {t.privacyMore}
            <ChevronIcon className="h-4 w-4 rtl:rotate-180" />
          </a>
          <button type="button" onClick={() => { setSheet(null); onForget(); }} className="text-[15px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink">
            {t.forgetSettings}
          </button>
        </div>
      </Sheet>
      <DocumentSheet t={t} kind={doc} onClose={() => setDoc(null)} conversation={conversationText} language={lang.code} state={state} />
    </div>
  );
}

function HeaderButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[14px] font-medium text-ink-2 transition hover:bg-paper-2 hover:text-ink sm:px-3"
    >
      {children}
    </button>
  );
}

function DockButton({ onClick, label, children, pressed }: { onClick: () => void; label: string; children: React.ReactNode; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-ink-2 transition hover:text-ink"
    >
      {children}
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

function AnswerBlock({ t, answer, playing, onListen, onDocument }: { t: UiStrings; answer: Answer; playing: boolean; onListen: () => void; onDocument: (k: DocumentKind) => void }) {
  const note =
    answer.confidence === "high"
      ? { text: t.wellEstablished, cls: "text-ok" }
      : answer.confidence === "low"
        ? { text: t.seeLawyer, cls: "text-accent-ink" }
        : { text: t.verifyLocally, cls: "text-muted" };

  return (
    <article className="rise">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{t.declaro}</span>
        <button
          type="button"
          onClick={onListen}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[13px] font-medium text-ink-2 transition hover:text-ink"
        >
          {playing ? <StopIcon className="h-3.5 w-3.5" /> : <SpeakerIcon className="h-4 w-4" />}
          {playing ? t.stop : t.listen}
        </button>
      </div>

      {answer.emergency !== "none" && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-danger/25 bg-danger-wash px-4 py-3">
          <p className="flex items-start gap-2 text-[15px] font-medium leading-snug text-danger">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            {t.inDanger}
          </p>
          <a href="tel:911" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger px-3.5 py-2 text-[14px] font-semibold text-white">
            <PhoneIcon className="h-4 w-4" />
            911
          </a>
        </div>
      )}

      <p className="whitespace-pre-line font-serif text-[20px] leading-[1.55] text-ink">{answer.text}</p>

      <p className={`mt-3 flex items-start gap-1.5 text-[14px] leading-snug ${note.cls}`}>
        <InfoIcon className="mt-px h-4 w-4 shrink-0" />
        {note.text}
      </p>

      {answer.resources.length > 0 && (
        <div className="mt-6">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">{t.getHelp}</h3>
          <ul className="mt-2 border-t border-line">
            {answer.resources.map((r) => (
              <li key={r.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-3">
                <span className="min-w-0 text-[15px] leading-snug text-ink">
                  {resourceLabel(t, r)}
                  {r.sms && (
                    <span className="block text-[13px] text-muted">
                      {t.help_textHotline}: <span dir="ltr">{r.sms.keyword ? `${r.sms.keyword} → ${r.sms.number}` : r.sms.number}</span>
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-2" dir="ltr">
                  {r.phone && (
                    <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[13px] font-semibold tabular-nums text-paper">
                      <PhoneIcon className="h-3.5 w-3.5" />
                      {r.phone}
                    </a>
                  )}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">
                      {t.visit}
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {answer.document && (
        <button
          type="button"
          onClick={() => onDocument(answer.document!)}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent-wash px-4 py-2.5 text-[14px] font-semibold text-accent-ink transition hover:border-accent"
        >
          <DocumentIcon className="h-4 w-4" />
          {t.makeDocument}: {t[DOC_LABEL[answer.document]]}
        </button>
      )}
    </article>
  );
}
