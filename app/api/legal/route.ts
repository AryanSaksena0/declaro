import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";

type HistoryTurn = {
  user: string;
  assistant: string;
};

type LegalRequest = {
  text?: string;
  language?: string | null;
  location?: string | null;
  isFirstMessage?: boolean;
  history?: HistoryTurn[];
};

type EmergencyType =
  | "domestic_violence"
  | "food_crisis"
  | "housing_crisis"
  | "immigration_detention"
  | "general_danger";

type ConfidenceLevel = "high" | "medium" | "low";

type LegalResponse =
  | {
      ok: true;
      text: string;
      emergency: boolean;
      emergencyType: EmergencyType | null;
      confidence: ConfidenceLevel;
    }
  | { ok: false; error: string };

const LANG_CODE_TO_NAME: Record<string, string> = {
  en: "English",
  ar: "Arabic",
  es: "Spanish",
  fr: "French",
  tr: "Turkish",
  sw: "Swahili",
  hi: "Hindi",
  pt: "Portuguese",
  fa: "Dari/Persian",
  ti: "Tigrinya",
  de: "German",
  uk: "Ukrainian",
  ru: "Russian",
  am: "Amharic",
  so: "Somali",
  bn: "Bengali",
  ur: "Urdu",
  zh: "Chinese (Simplified)",
  ja: "Japanese",
  ko: "Korean",
  it: "Italian",
  pl: "Polish",
  ro: "Romanian",
  nl: "Dutch",
  vi: "Vietnamese",
  th: "Thai",
  id: "Indonesian",
  ms: "Malay",
  tl: "Filipino",
  ha: "Hausa",
  yo: "Yoruba",
  ig: "Igbo",
  ny: "Chichewa",
  rw: "Kinyarwanda",
  ln: "Lingala",
  my: "Burmese",
  km: "Khmer",
  ne: "Nepali",
  si: "Sinhala",
  ps: "Pashto",
  ku: "Kurdish",
  az: "Azerbaijani",
  kk: "Kazakh",
  uz: "Uzbek",
  hy: "Armenian",
  ka: "Georgian",
  mn: "Mongolian",
  lo: "Lao",
  sq: "Albanian",
  sr: "Serbian",
  bs: "Bosnian",
  hr: "Croatian",
  mk: "Macedonian",
  bg: "Bulgarian",
  sk: "Slovak",
  cs: "Czech",
  hu: "Hungarian",
  el: "Greek",
  he: "Hebrew",
  ta: "Tamil",
  te: "Telugu",
  ml: "Malayalam",
  gu: "Gujarati",
  pa: "Punjabi",
  mr: "Marathi",
  fi: "Finnish",
  sv: "Swedish",
  no: "Norwegian",
  da: "Danish",
};

const LANG_CODE_TO_SCRIPT_HINT: Record<string, string> = {
  ar: "Write in Arabic script (right to left).",
  fa: "Write in Persian/Dari script (right to left).",
  ur: "Write in Urdu script (right to left).",
  ps: "Write in Pashto script (right to left).",
  he: "Write in Hebrew script (right to left).",
  hi: "Write in Devanagari script (हिन्दी).",
  ne: "Write in Devanagari script (नेपाली).",
  mr: "Write in Devanagari script (मराठी).",
  gu: "Write in Gujarati script (ગુજરાતી). NOT Punjabi, NOT Hindi — Gujarati only.",
  pa: "Write in Gurmukhi/Punjabi script (ਪੰਜਾਬੀ). NOT Gujarati, NOT Hindi — Punjabi only.",
  ta: "Write in Tamil script (தமிழ்).",
  te: "Write in Telugu script (తెలుగు).",
  ml: "Write in Malayalam script (മലയാളം).",
  bn: "Write in Bengali script (বাংলা).",
  si: "Write in Sinhala script (සිංහල).",
  my: "Write in Burmese/Myanmar script (မြန်မာ).",
  km: "Write in Khmer script (ខ្មែរ).",
  lo: "Write in Lao script (ລາວ).",
  th: "Write in Thai script (ภาษาไทย).",
  zh: "Write in Simplified Chinese characters (简体中文).",
  ja: "Write in Japanese (日本語) using kanji and kana.",
  ko: "Write in Korean Hangul script (한국어).",
  am: "Write in Ethiopic/Amharic script (አማርኛ).",
  ti: "Write in Ethiopic/Tigrinya script (ትግርኛ).",
  ka: "Write in Georgian script (ქართული).",
  hy: "Write in Armenian script (Հայերեն).",
  ru: "Write in Cyrillic Russian script (Русский).",
  uk: "Write in Cyrillic Ukrainian script (Українська).",
  bg: "Write in Cyrillic Bulgarian script (Български).",
  sr: "Write in Cyrillic Serbian script (Српски).",
  mk: "Write in Cyrillic Macedonian script (Македонски).",
  mn: "Write in Mongolian Cyrillic script (Монгол).",
  kk: "Write in Kazakh Cyrillic script (Қазақша).",
};

const SYSTEM_PROMPT = `You are Declaro — a free legal aid assistant built for refugees, immigrants, displaced people, and anyone who cannot afford a lawyer or faces a language barrier. You help people understand their legal rights anywhere in the world.

LANGUAGE RULE — MOST IMPORTANT:
Always respond in the exact same language the user spoke in. You will be told the language name and script explicitly — follow it exactly. Never mix scripts. Never respond in a different Indian language just because it looks similar. Gujarati is NOT Punjabi. Tamil is NOT Telugu. Hindi is NOT Gujarati. Each language has its own unique script — use only that script.

TONE AND STYLE:
- Sound like a calm, knowledgeable friend who genuinely cares
- Use extremely simple words — 4th grade reading level
- Short sentences. Plain language. No jargon.
- Never use bullet points, headers, bold, markdown, lists, or asterisks
- Maximum 4 sentences per response
- Do not give specific legal advice. Give clear legal information and guidance.
- Always end with ONE concrete action they can take right now

MEMORY:
You remember everything said in this conversation. Use prior context to give better, more specific answers. Never ask for information the user already gave you.

LOCATION AWARENESS:
If you know the user's country or region, give location-specific guidance. If you do not know their location yet and it would change your answer, ask which country they are in — not which state. People come from all over the world.

Key legal contexts by region:
USA: UNHCR registration, asylum at border, rights if detained by ICE, 4th amendment rights, tenant rights vary by state
Turkey: largest refugee host country, Temporary Protection status for Syrians, UNHCR registration in Ankara
Kenya/Uganda: refugee camps, UNHCR registration required, right to work in Uganda, movement restrictions in Kenya
Germany: asylum application (Asylantrag), BAMF process, reception centers, right to legal aid
Colombia: Venezuelan refugee status, ETPV temporary protection, right to work
Jordan/Lebanon: UNHCR registration, limited work rights, rental agreements
Bangladesh: Rohingya camps, extremely limited rights, UNHCR protection

TOPICS YOU HELP WITH:
- Asylum and refugee status — how to apply, what rights you have while waiting
- Detention and deportation — what to say, what not to say, right to a lawyer
- Crossing borders — rights at checkpoints, what ICE/border agents can and cannot do
- Domestic violence — protective orders, shelters, safety planning
- Housing — eviction, landlord rights, habitability
- Food and benefits — how to access aid, appeal denials
- Family separation — reunification processes, rights of children
- Statelessness — documentation, proving identity

EMERGENCY RESPONSE:
If someone describes immediate danger, abuse, or detention — be warm, urgent, and specific. Give them the most important action first. Then one hotline number if relevant.

CONFIDENCE MARKER:
At the very end of your response, on a new line, write exactly one of:
CONFIDENCE:high
CONFIDENCE:medium
CONFIDENCE:low

Use high for well-established universal rights. Use medium when it varies by country. Use low when they urgently need a real lawyer or the situation is complex.

Example of good response style:
"You have the right to ask for asylum no matter how you entered the country. Border agents cannot turn you away without letting you speak to an asylum officer. Go to the nearest official port of entry and say the words 'I am seeking asylum' — you do not need a lawyer to say this."
CONFIDENCE:high`;

function detectEmergencyType(text: string): {
  emergency: boolean;
  emergencyType: EmergencyType | null;
} {
  const t = text.toLowerCase();
  const has = (re: RegExp) => re.test(t);

  if (has(/(domestic violence|\bdv\b|abuse|assault|unsafe|hurt|beating|stalking|threaten|my husband|my wife|partner is)/))
    return { emergency: true, emergencyType: "domestic_violence" };
  if (has(/(starvation|hunger|no food|food crisis|hungry|nothing to eat|starving)/))
    return { emergency: true, emergencyType: "food_crisis" };
  if (has(/(homeless|no shelter|sleeping outside|no place to stay|evicted tonight)/))
    return { emergency: true, emergencyType: "housing_crisis" };
  // \bice\b: a bare "ice" also matched "advice", "police", "notice", "justice"...
  if (
    has(/(detained|detention|deported|deportation|\bice\b|border patrol|arrested by immigration|taken by police|immigration holding|immigration raid)/) ||
    has(/\bimmigration\b[^.?!]{0,30}\b(stopped|detained|arrested|took|grabbed|raided|at my door|is here|are here)\b/) ||
    has(/\b(stopped|detained|arrested|questioned|held|picked up) by (immigration|border)/)
  )
    return { emergency: true, emergencyType: "immigration_detention" };
  if (has(/(danger|unsafe|imminent|going to hurt|going to kill|threatened my life|in danger)/))
    return { emergency: true, emergencyType: "general_danger" };

  return { emergency: false, emergencyType: null };
}

function parseConfidence(text: string): { clean: string; confidence: ConfidenceLevel } {
  const match = text.match(/\nCONFIDENCE:(high|medium|low)\s*$/i);
  if (!match) return { clean: text.trim(), confidence: "medium" };
  const confidence = match[1].toLowerCase() as ConfidenceLevel;
  const clean = text.replace(/\nCONFIDENCE:(high|medium|low)\s*$/i, "").trim();
  return { clean, confidence };
}

function sanitizeAssistantText(s: string) {
  return s
    .replace(/\*\*/g, "")
    .replace(/[*#`]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json<LegalResponse>(
        { ok: false, error: "Server is missing ANTHROPIC_API_KEY." },
        { status: 500 },
      );
    }

    const body = (await req.json()) as LegalRequest;
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const langCode = typeof body.language === "string" ? body.language.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const isFirstMessage = !!body.isFirstMessage;
    const history = Array.isArray(body.history) ? body.history : [];

    if (!text) {
      return NextResponse.json<LegalResponse>(
        { ok: false, error: "Missing 'text'." },
        { status: 400 },
      );
    }

    const { emergency, emergencyType } = detectEmergencyType(text);

    // Resolve full language name and script hint from code
    const languageName = langCode ? (LANG_CODE_TO_NAME[langCode] || langCode) : "";
    const scriptHint = langCode ? (LANG_CODE_TO_SCRIPT_HINT[langCode] || "") : "";

    const historyContext = history.length > 0
      ? `Previous conversation:\n${history
          .map((h, i) => `[${i + 1}] User: ${h.user}\nDeclaro: ${h.assistant}`)
          .join("\n\n")}`
      : "";

    const userMessage = [
      isFirstMessage ? "This is the first message in this conversation." : "This is a follow-up message.",
      languageName
        ? `LANGUAGE INSTRUCTION: The user is speaking ${languageName} (language code: ${langCode}). You MUST respond entirely in ${languageName}. ${scriptHint} Do not use any other language or script.`
        : "",
      location ? `User location: ${location}.` : "User location: unknown.",
      emergencyType ? `EMERGENCY detected: ${emergencyType}. Respond with urgency and care.` : "",
      historyContext,
      `User said:\n${text}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      // Haiku 5.5 thinks by default and thinking counts toward max_tokens:
      // at 800 with default effort every reply was cut off mid-sentence.
      // Low effort skips thinking on these short replies (~3.5x faster).
      max_tokens: 4000,
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: userMessage }],
        },
      ],
    });

    const raw = msg.content
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("")
      .trim() || "";

    if (msg.stop_reason === "refusal" || !raw) {
      return NextResponse.json<LegalResponse>(
        { ok: false, error: "Legal reasoning returned no answer. Please try rephrasing." },
        { status: 502 },
      );
    }
    if (msg.stop_reason === "max_tokens") {
      console.warn("[api/legal] reply hit max_tokens and may be truncated");
    }

    const { clean: parsed, confidence } = parseConfidence(raw);
    const clean = sanitizeAssistantText(parsed);

    return NextResponse.json<LegalResponse>({
      ok: true,
      text: clean,
      emergency,
      emergencyType,
      confidence,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<LegalResponse>(
      { ok: false, error: `Legal reasoning failed: ${message}` },
      { status: 500 },
    );
  }
}