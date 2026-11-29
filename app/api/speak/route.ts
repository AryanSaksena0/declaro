import OpenAI from "openai";
import { guard, json, NO_STORE_HEADERS } from "@/app/lib/server/guard";

export const runtime = "nodejs";

// tts-1 accepts up to 4096 characters. Declaro's answers are a few sentences.
const MAX_CHARS = 4096;

/**
 * Text to speech for Declaro's own answer (not the person's words). The audio is
 * returned straight to the browser and never stored.
 */
export async function POST(req: Request) {
  const blocked = guard(req, { route: "speak", perMinute: 30, maxBytes: 20_000 });
  if (blocked) return blocked;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json({ ok: false, error: "not_configured" }, { status: 500 });

  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim().slice(0, MAX_CHARS) : "";
  } catch {
    return json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!text) return json({ ok: false, error: "empty" }, { status: 400 });

  try {
    const openai = new OpenAI({ apiKey });
    const audio = await openai.audio.speech.create({ model: "tts-1", voice: "nova", input: text, response_format: "mp3" });
    return new Response(await audio.arrayBuffer(), {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", ...NO_STORE_HEADERS },
    });
  } catch (err) {
    const status = err instanceof OpenAI.APIError ? err.status : undefined;
    console.error("[speak] failed", status ?? (err instanceof Error ? err.name : "unknown"));
    return json({ ok: false, error: status === 429 ? "busy" : "failed" }, { status: status === 429 ? 503 : 500 });
  }
}
