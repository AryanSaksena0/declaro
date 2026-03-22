import { NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

type SpeakRequest = {
  text?: string;
  language?: string | null;
};

type SpeakError = { ok: false; error: string };

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json<SpeakError>(
      { ok: false, error: "Server is missing OPENAI_API_KEY." },
      { status: 500 },
    );
  }

  try {
    const body = (await req.json()) as SpeakRequest;
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const language =
      typeof body.language === "string" ? body.language.trim() : "";
    // We accept `language` from the client, but we intentionally do not
    // prepend any language prefix to the spoken TTS input.
    void language;

    if (!text) {
      return NextResponse.json<SpeakError>(
        { ok: false, error: "Missing 'text'." },
        { status: 400 },
      );
    }

    const openai = new OpenAI({ apiKey });
    // IMPORTANT: Speak only the legal guidance text.
    // Do not prepend any "Language: ..." or other prefixes to the TTS input.
    const input = text;

    const audio = await openai.audio.speech.create({
      model: "tts-1",
      voice: "nova",
      input,
      response_format: "mp3",
    });

    const bytes = await audio.arrayBuffer();
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<SpeakError>(
      { ok: false, error: `TTS failed: ${message}` },
      { status: 500 },
    );
  }
}

