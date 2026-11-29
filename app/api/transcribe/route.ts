import OpenAI from "openai";
import { guard, json } from "@/app/lib/server/guard";
import { TRANSCRIBE_HINT_CODES } from "@/app/lib/languages";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // ~10+ minutes of compressed speech

type TranscribeResponse = { ok: true; text: string } | { ok: false; error: string };

/**
 * Speech to text. The audio is streamed to OpenAI's transcription endpoint and
 * then dropped: Declaro never writes it to disk or logs it, and OpenAI does not
 * retain audio sent to this endpoint for abuse monitoring.
 */
export async function POST(req: Request) {
  const blocked = guard(req, { route: "transcribe", perMinute: 20, maxBytes: MAX_AUDIO_BYTES + 64 * 1024 });
  if (blocked) return blocked;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json<TranscribeResponse>({ ok: false, error: "not_configured" }, { status: 500 });

  let audio: FormDataEntryValue | null;
  let language = "";
  try {
    const form = await req.formData();
    audio = form.get("audio");
    language = String(form.get("language") ?? "");
  } catch {
    return json<TranscribeResponse>({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!(audio instanceof File) || audio.size === 0) return json<TranscribeResponse>({ ok: false, error: "no_audio" }, { status: 400 });
  if (audio.size > MAX_AUDIO_BYTES) return json<TranscribeResponse>({ ok: false, error: "too_large" }, { status: 413 });

  try {
    const openai = new OpenAI({ apiKey });
    const result = await openai.audio.transcriptions.create({
      file: audio,
      model: "whisper-1",
      // The person picked their language; telling the model avoids mix-ups
      // between similar languages. Unsupported codes fall back to detection.
      ...(TRANSCRIBE_HINT_CODES.has(language) && language !== "yue" ? { language } : {}),
    });
    return json<TranscribeResponse>({ ok: true, text: (result.text ?? "").trim() });
  } catch (err) {
    const status = err instanceof OpenAI.APIError ? err.status : undefined;
    console.error("[transcribe] failed", status ?? (err instanceof Error ? err.name : "unknown"));
    const busy = status === 429;
    return json<TranscribeResponse>({ ok: false, error: busy ? "busy" : "failed" }, { status: busy ? 503 : 500 });
  }
}
