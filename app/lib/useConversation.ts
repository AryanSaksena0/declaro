"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UiStrings } from "./strings";
import { useVoiceRecorder, type RecorderError } from "./useVoiceRecorder";

export type DocumentKind = "rights_card" | "landlord_letter" | "benefits_appeal" | "small_claims";
export type Resource = { id?: string; vars?: Record<string, string>; label: string; phone?: string; sms?: { number: string; keyword?: string }; url?: string };
export type Answer = {
  text: string;
  confidence: "high" | "medium" | "low";
  emergency: string;
  document: DocumentKind | null;
  resources: Resource[];
};
export type Turn = { id: string; question: string; viaVoice: boolean; status: "thinking" | "done" | "error"; answer?: Answer };

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

/**
 * Everything a conversation needs: asking, voice input, read-aloud, errors.
 * Turns live only in memory, so nothing is saved anywhere.
 */
export function useConversation({ t, language, readAloud }: { t: UiStrings; language: string; readAloud: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  // The US state the person mentioned in this conversation, if any. Only in
  // memory: it is forgotten on "New question" or when the page closes.
  const [state, setState] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "transcribing" | "answering">(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const turnsRef = useRef<Turn[]>([]);
  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrls = useRef(new Map<string, string>());

  const stopAudio = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(null);
  }, []);

  const play = useCallback(
    async (id: string, text: string) => {
      stopAudio();
      try {
        let url = audioUrls.current.get(id);
        if (!url) {
          const res = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language }) });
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
    },
    [stopAudio, language],
  );

  useEffect(() => {
    const urls = audioUrls.current;
    return () => {
      audioRef.current?.pause();
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const errorFor = useCallback((code: string | undefined) => (code === "busy" ? t.errorBusy : t.errorGeneric), [t]);

  const ask = useCallback(
    async (question: string, viaVoice: boolean) => {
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
          body: JSON.stringify({ text, language, state, history, viaVoice }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) throw new Error(data?.error ?? "failed");
        const answer: Answer = { text: data.text, confidence: data.confidence, emergency: data.emergency, document: data.document, resources: data.resources ?? [] };
        setTurns((prev) => prev.map((x) => (x.id === id ? { ...x, status: "done", answer } : x)));
        if (typeof data.state === "string" || data.state === null) setState(data.state ?? null);
        if (readAloud) void play(id, answer.text);
      } catch (e) {
        setTurns((prev) => prev.map((x) => (x.id === id ? { ...x, status: "error" } : x)));
        setError(errorFor(e instanceof Error ? e.message : undefined));
      } finally {
        setBusy(null);
      }
    },
    [language, state, readAloud, play, errorFor],
  );

  const onAudio = useCallback(
    async (blob: Blob, quiet: boolean) => {
      setError(null);
      setBusy("transcribing");
      try {
        const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
        const form = new FormData();
        form.append("audio", new File([blob], `speech.${ext}`, { type: blob.type || "audio/webm" }));
        form.append("language", language);
        const res = await fetch("/api/transcribe", { method: "POST", body: form });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) throw new Error(data?.error ?? "failed");
        const text = String(data.text ?? "").trim();
        setBusy(null);
        if (!text) {
          // Nothing came back: if the meter also heard nothing, point at the microphone.
          setError(quiet ? t.errorNoSound : t.errorNoWords);
          return;
        }
        await ask(text, true);
      } catch (e) {
        setBusy(null);
        setError(errorFor(e instanceof Error ? e.message : undefined));
      }
    },
    [language, ask, t, errorFor],
  );

  const recorder = useVoiceRecorder({
    onRecording: (blob, { quiet }) => void onAudio(blob, quiet),
    onError: (err: RecorderError) => {
      const map: Record<RecorderError, string> = {
        unsupported: t.errorMicUnsupported,
        denied: t.errorMicDenied,
        "no-sound": t.errorNoSound,
        "too-short": t.errorTooShort,
        failed: t.errorGeneric,
      };
      setError(map[err]);
    },
  });

  const listening = recorder.state === "recording" || recorder.state === "starting";
  const micHandlers = {
    ...recorder.pressHandlers,
    onPointerDown: (e: React.PointerEvent) => {
      stopAudio();
      setError(null);
      recorder.pressHandlers.onPointerDown(e);
    },
  };

  const reset = useCallback(() => {
    recorder.cancel();
    stopAudio();
    audioUrls.current.forEach((u) => URL.revokeObjectURL(u));
    audioUrls.current.clear();
    setTurns([]);
    setError(null);
    setState(null);
  }, [recorder, stopAudio]);

  const status = busy ? t.micThinking : listening ? t.micListening : t.micIdle;

  return { turns, state, busy, error, setError, playing, play, stopAudio, ask, listening, level: recorder.level, micHandlers, recorderState: recorder.state, reset, status };
}

export type ConversationApi = ReturnType<typeof useConversation>;
