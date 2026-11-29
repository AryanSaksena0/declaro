"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderState = "idle" | "starting" | "recording";
export type RecorderError = "unsupported" | "denied" | "no-sound" | "too-short" | "failed";

type Options = {
  /** `quiet` means the level meter heard almost nothing; the audio is still sent. */
  onRecording: (audio: Blob, info: { quiet: boolean }) => void;
  onError: (error: RecorderError, detail?: string) => void;
};

const MIN_DURATION_MS = 400;
// Peak RMS below this means the meter heard (near) silence. It is only a hint for
// the error message: some phones and headsets feed the meter zeros while the
// recording itself is fine, so a recording is never thrown away because of it.
const SILENCE_PEAK_RMS = 0.004;
// A press held longer than this is "hold to talk": releasing it sends.
const HOLD_THRESHOLD_MS = 450;

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

/**
 * Microphone recorder that supports both press-and-hold and tap-to-toggle,
 * reports a live input level, and tells apart "too short", "no sound", and
 * real failures instead of guessing from file size.
 * Audio never leaves the browser until onRecording hands the blob to the caller.
 */
export function useVoiceRecorder({ onRecording, onError }: Options) {
  const [state, setState] = useState<RecorderState>("idle");
  const [level, setLevel] = useState(0);

  const onRecordingRef = useRef(onRecording);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onRecordingRef.current = onRecording;
    onErrorRef.current = onError;
  });

  const stateRef = useRef<RecorderState>("idle");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedAtRef = useRef(0);
  const peakRef = useRef(0);
  const meterRanRef = useRef(false);
  const discardRef = useRef(false);
  const pressRef = useRef<{ at: number; stopOnRelease: boolean } | null>(null);

  const setBoth = (s: RecorderState) => {
    stateRef.current = s;
    setState(s);
  };

  const teardown = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    setLevel(0);
  }, []);

  useEffect(() => () => {
    discardRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    teardown();
  }, [teardown]);

  const start = useCallback(async () => {
    if (stateRef.current !== "idle") return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onErrorRef.current("unsupported");
      return;
    }
    setBoth("starting");
    // Create the meter's AudioContext synchronously, inside the user's tap:
    // Safari only lets an AudioContext run if it starts during a gesture.
    let ctx: AudioContext | null = null;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        ctx = new Ctx();
        void ctx.resume().catch(() => {});
      }
    } catch {
      ctx = null;
    }
    audioCtxRef.current = ctx;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;

      // Live level meter + silence detection, computed locally. If the browser
      // keeps the AudioContext suspended, the meter is skipped, never trusted.
      peakRef.current = 0;
      meterRanRef.current = false;
      if (ctx) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const data = new Float32Array(analyser.fftSize);
        const meterCtx = ctx;
        const tick = () => {
          if (meterCtx.state === "running") meterRanRef.current = true;
          analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length);
          if (rms > peakRef.current) peakRef.current = rms;
          setLevel((prev) => prev * 0.6 + Math.min(1, rms * 8) * 0.4);
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }

      const mimeType = pickMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 64000 } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRef.current = false;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const duration = Date.now() - startedAtRef.current;
        const peak = peakRef.current;
        const meterRan = meterRanRef.current;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
        chunksRef.current = [];
        teardown();
        setBoth("idle");
        if (discardRef.current) return;
        if (duration < MIN_DURATION_MS) onErrorRef.current("too-short");
        else if (blob.size === 0) onErrorRef.current("no-sound");
        else onRecordingRef.current(blob, { quiet: meterRan && peak < SILENCE_PEAK_RMS });
      };
      startedAtRef.current = Date.now();
      recorder.start(250);
      setBoth("recording");
    } catch (e) {
      teardown();
      setBoth("idle");
      const name = e instanceof DOMException ? e.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") onErrorRef.current("denied");
      else if (name === "NotFoundError" || name === "OverconstrainedError") onErrorRef.current("unsupported");
      else onErrorRef.current("failed", e instanceof Error ? e.message : undefined);
    }
  }, [teardown]);

  const stop = useCallback(() => {
    const r = recorderRef.current;
    if (r && r.state !== "inactive") r.stop();
  }, []);

  const cancel = useCallback(() => {
    discardRef.current = true;
    stop();
  }, [stop]);

  /** Pointer handlers that make one button work as hold-to-talk and tap-to-toggle. */
  const pressHandlers = {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button !== 0) return;
      if (stateRef.current === "recording") {
        pressRef.current = { at: Date.now(), stopOnRelease: true };
        return;
      }
      pressRef.current = { at: Date.now(), stopOnRelease: false };
      void start();
    },
    onPointerUp: () => {
      const press = pressRef.current;
      pressRef.current = null;
      if (!press) return;
      if (press.stopOnRelease) return stop();
      // Released after holding while already recording: hold-to-talk, so send.
      // (If the permission prompt was still open, state is "starting": keep going in tap mode.)
      if (stateRef.current === "recording" && Date.now() - press.at >= HOLD_THRESHOLD_MS) stop();
    },
    onPointerCancel: () => {
      pressRef.current = null;
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat) return;
      if (stateRef.current === "recording") stop();
      else void start();
    },
  };

  return { state, level, start, stop, cancel, pressHandlers };
}
