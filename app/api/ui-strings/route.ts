import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { EN_STRINGS, STRINGS_VERSION, type UiStrings } from "@/app/lib/strings";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";

export const runtime = "nodejs";

/**
 * Interface text in the requested language. Contains no user data, so the
 * response is cached by Vercel's CDN: each language is translated once per
 * version of the English text, not once per visitor.
 */
const memo = new Map<string, UiStrings>();

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const lang = LANGUAGE_BY_CODE[params.get("lang") ?? ""];
  const version = params.get("v");
  if (!lang) return NextResponse.json({ ok: false, error: "unknown_language" }, { status: 400 });
  if (lang.code === "en") return cached(EN_STRINGS, version);

  const key = `${lang.code}:${STRINGS_VERSION}`;
  const hit = memo.get(key);
  if (hit) return cached(hit, version);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 500 });

  try {
    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 16000,
      output_config: { effort: "low" },
      system:
        "You translate the interface text of Declaro, a free legal information app for people in the United States. Translate into natural, simple, warm everyday language that someone with little schooling understands. Keep the meaning exact. Keep placeholders like {n} unchanged. Keep the names Declaro, OpenAI, Anthropic, 911 and 988 unchanged. Return only a JSON object with exactly the same keys as the input.",
      messages: [
        {
          role: "user",
          content: `Translate the values into ${lang.name}${lang.script ? ` (write in ${lang.script})` : ""}.\n\n${JSON.stringify(EN_STRINGS)}`,
        },
      ],
    });
    const text = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("");
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    const parsed = JSON.parse(text.slice(start, end + 1)) as Partial<Record<keyof UiStrings, unknown>>;
    const result = { ...EN_STRINGS };
    for (const k of Object.keys(EN_STRINGS) as (keyof UiStrings)[]) {
      const v = parsed[k];
      if (typeof v === "string" && v.trim()) result[k] = v.trim();
    }
    memo.set(key, result);
    return cached(result, version);
  } catch (err) {
    console.error("[ui-strings] translation failed", err instanceof Error ? err.name : "unknown");
    // Fall back to English rather than breaking the page; don't cache the fallback.
    return NextResponse.json({ ok: true, strings: EN_STRINGS, fallback: true }, { headers: { "Cache-Control": "no-store" } });
  }
}

function cached(strings: UiStrings, version: string | null) {
  const current = version === STRINGS_VERSION;
  return NextResponse.json(
    { ok: true, strings },
    {
      headers: {
        "Cache-Control": current ? "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400" : "no-store",
      },
    },
  );
}
