import OpenAI from "openai";
import { guard, json, NO_STORE_HEADERS } from "@/app/lib/server/guard";
import { voiceInstructions } from "@/app/lib/server/voice";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";

export const runtime = "nodejs";

// The speech model accepts up to 4096 characters. Declaro's answers are a few sentences.
const MAX_CHARS = 4096;

/**
 * Text to speech for Declaro's own answer (not the person's words). The audio is
 * returned straight to the browser and never stored.
 */
export async function POST(req: Request) {
  const blocked = guard(req, { route: "speak", perMinute: 30, maxBytes: 20_000 });
  if (blocked) return blocked;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("[speak] OPENAI_API_KEY is not set for this deployment's environment");
    return json({ ok: false, error: "not_configured" }, { status: 500 });
  }

  let text = "";
  let language = "en";
  try {
    const body = (await req.json()) as { text?: unknown; language?: unknown };
    text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_CHARS) : "";
    language = typeof body.language === "string" ? body.language.slice(0, 8) : "en";
  } catch {
    return json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!text) return json({ ok: false, error: "empty" }, { status: 400 });

  try {
    const openai = new OpenAI({ apiKey });
    // gpt-4o-mini-tts takes instructions, so each language is spoken by a native
    // voice with that community's accent instead of an American one.
    const lang = LANGUAGE_BY_CODE[language] ?? LANGUAGE_BY_CODE.en;
    const audio = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "marin",
      input: text,
      instructions: voiceInstructions(lang),
      response_format: "mp3",
    });
    return new Response(await audio.arrayBuffer(), {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", ...NO_STORE_HEADERS },
    });
  } catch (err) {
    const status = err instanceof OpenAI.APIError ? err.status : undefined;
    console.error("[speak] failed", status ?? "", err instanceof OpenAI.APIError ? err.message.slice(0, 160) : err instanceof Error ? err.name : "unknown");
    return json({ ok: false, error: status === 429 ? "busy" : "failed" }, { status: status === 429 ? 503 : 500 });
  }
}
