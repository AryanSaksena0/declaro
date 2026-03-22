import { NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

type TranscribeResponse =
  | { ok: true; text: string; language: string | null }
  | { ok: false; error: string };

export async function POST(req: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing OPENAI_API_KEY" },
      { status: 500 },
    );
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json<TranscribeResponse>(
        { ok: false, error: "Server is missing OPENAI_API_KEY." },
        { status: 500 },
      );
    }

    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File)) {
      return NextResponse.json<TranscribeResponse>(
        { ok: false, error: "Missing audio file field 'audio'." },
        { status: 400 },
      );
    }

    const openai = new OpenAI({ apiKey });
    const result = await openai.audio.transcriptions.create({
      file: audio,
      model: "whisper-1",
      response_format: "verbose_json",
    });

    const text = (result as unknown as { text?: string }).text ?? "";
    const language =
      (result as unknown as { language?: string | null }).language ?? null;

    return NextResponse.json<TranscribeResponse>({ ok: true, text, language });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<TranscribeResponse>(
      { ok: false, error: `Transcription failed: ${message}` },
      { status: 500 },
    );
  }
}

