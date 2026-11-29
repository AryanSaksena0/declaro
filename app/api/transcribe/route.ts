import OpenAI from "openai";
import { guard, json } from "@/app/lib/server/guard";
import { LANGUAGE_BY_CODE, TRANSCRIBE_HINT_CODES } from "@/app/lib/languages";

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
  if (!apiKey) {
    console.error("[transcribe] OPENAI_API_KEY is not set for this deployment's environment");
    return json<TranscribeResponse>({ ok: false, error: "not_configured" }, { status: 500 });
  }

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

  // The person picked their language. Telling the model avoids mix-ups between
  // similar languages: as a `language` code where the model accepts one, and
  // otherwise by naming the language in a short prompt.
  const lang = LANGUAGE_BY_CODE[language];
  const prompt = lang ? `The speaker is talking in ${lang.name} (${lang.nativeName}) about a legal problem in the United States.` : undefined;
  const hint = TRANSCRIBE_HINT_CODES.has(language) ? { language } : prompt ? { prompt } : {};

  try {
    const openai = new OpenAI({ apiKey });
    const transcribe = (extra: { language?: string; prompt?: string }) =>
      openai.audio.transcriptions.create({
        file: audio as File,
        // gpt-4o-transcribe understands accents and less common languages much better than whisper-1, at the same price.
        model: "gpt-4o-transcribe",
        ...extra,
      });
    let result;
    try {
      result = await transcribe(hint);
    } catch (err) {
      // If the model stops accepting a language code, fall back to the prompt.
      if (!(err instanceof OpenAI.APIError && err.status === 400 && "language" in hint)) throw err;
      result = await transcribe(prompt ? { prompt } : {});
    }
    return json<TranscribeResponse>({ ok: true, text: (result.text ?? "").trim() });
  } catch (err) {
    const status = err instanceof OpenAI.APIError ? err.status : undefined;
    console.error("[transcribe] failed", status ?? "", err instanceof OpenAI.APIError ? err.message.slice(0, 160) : err instanceof Error ? err.name : "unknown");
    const busy = status === 429;
    return json<TranscribeResponse>({ ok: false, error: busy ? "busy" : "failed" }, { status: busy ? 503 : 500 });
  }
}
