import { after } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { FEDERAL_BASELINE } from "@/app/lib/law/federal";
import { getStateProfile, helpResources, stateContext, type EmergencyType, type Topic } from "@/app/lib/law/profile";
import type { HelpResource } from "@/app/lib/law/hotlines";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { STATE_BY_CODE } from "@/app/lib/usStates";
import { guard, json } from "@/app/lib/server/guard";
import { countQuestion } from "@/app/lib/server/counter";

export const runtime = "nodejs";

const MODEL = "claude-haiku-5-5";
const MAX_TEXT = 2000;
const MAX_HISTORY = 6;

type DocumentKind = "rights_card" | "landlord_letter" | "benefits_appeal" | "small_claims";
type Confidence = "high" | "medium" | "low";

type LegalRequest = {
  text?: unknown;
  language?: unknown;
  state?: unknown;
  history?: unknown;
  viaVoice?: unknown;
};

export type LegalResponse =
  | {
      ok: true;
      text: string;
      confidence: Confidence;
      topic: Topic;
      emergency: EmergencyType;
      document: DocumentKind | null;
      resources: HelpResource[];
      /** The US state the person has said they're in, if any (kept by the browser for this conversation only). */
      state: string | null;
    }
  | { ok: false; error: string };

const SYSTEM_PROMPT = `You are Declaro, a free legal information service for people in the United States. Many people who use Declaro are immigrants, have low incomes, or find reading hard. Your answers are read out loud to them.

SCOPE
- Only United States law: federal law plus the person's state and local rules. If someone is outside the US or asks about another country's law, say kindly that Declaro only covers US law and suggest a local legal aid organization or UNHCR where they are.
- You give legal information, not legal advice. Never say you are a lawyer. You can explain rights, options, deadlines, and next steps.

HOW TO ANSWER
- Answer entirely in the person's language (given below), in the correct script. Write it the way a native speaker from that community would naturally say it: everyday words and natural word order, never a word-for-word translation from English. Use the words immigrants in the US really use for things like rent, landlord, boss, or immigration officers.
- When a US legal term matters (for example asylum, green card, eviction notice), say it in their language and add the English term once in parentheses, so they can recognize it on paperwork.
- Use very simple words and short sentences, like talking to a friend. No lists, headings, bullet points, bold text, emojis, or markdown: your words are spoken.
- Keep it short enough to listen to: 3 to 5 sentences, under about 90 words. Start with the single most important thing for their safety or rights. End with one concrete step they can take today. If there is more to say, offer to explain more.
- Base facts on the NATIONWIDE and STATE REFERENCE material below. Prefer it over memory. If something depends on the county or city and you don't know where they are, say that rules there may differ, and ask which county or city they are in.
- Never make up phone numbers, websites, form numbers, statute numbers, deadlines, or dollar amounts. Use only ones from the reference material, or say their local legal aid can tell them. The app shows checked phone numbers and links under your answer, so you can say "the numbers are on your screen" instead of reading long numbers aloud. You may say 911 and 988.
- Declaro never knows where someone is unless they say it. If you don't know their state and the answer really depends on it, give the nationwide answer first, then kindly ask which state or city they live in, and say they don't have to share it. Don't ask if the answer is the same everywhere.
- If the question is not legal but is about safety or basic needs (food, shelter, health), still help briefly. Otherwise explain what Declaro can help with.
- Do not ask for their name, address, or immigration status. If they share personal details, don't repeat them back.
- If someone is in danger now, your first sentence tells them to call 911 (or 988 for thoughts of suicide).

AFTER YOUR ANSWER, write one final line exactly in this format and nothing after it:
META confidence=<high|medium|low> topic=<immigration|housing|work|family_safety|benefits|money|criminal|health|school|other> emergency=<none|violence|immigration_detention|self_harm|trafficking|homeless_tonight> document=<none|rights_card|landlord_letter|benefits_appeal|small_claims> state=<two-letter code|none>
- confidence: high = a well-established right that applies everywhere; medium = depends on state or local details; low = complicated, they should talk to a lawyer soon.
- emergency: only when there is danger or detention happening now or about to happen.
- state: the US state (or DC) the person has said they live in anywhere in this conversation, as its two-letter code (for example TX). If they named only a city or county, use the state it is in. If they haven't said, write none. Never guess.
- document: only when a written document would clearly help (rights_card for immigration encounters, landlord_letter for repairs or illegal eviction, benefits_appeal for a denied or cut-off benefit, small_claims for money someone owes them).`;

const TOPICS: Topic[] = ["immigration", "housing", "work", "family_safety", "benefits", "money", "criminal", "health", "school", "other"];
const EMERGENCIES: EmergencyType[] = ["none", "violence", "immigration_detention", "self_harm", "trafficking", "homeless_tonight"];
const DOCUMENTS: DocumentKind[] = ["rights_card", "landlord_letter", "benefits_appeal", "small_claims"];

function parseMeta(raw: string) {
  const lines = raw.trim().split("\n");
  let metaLine = "";
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  if (lines.length && /^META\b/i.test(lines[lines.length - 1].trim())) metaLine = lines.pop()!.trim();
  const get = (key: string) => metaLine.match(new RegExp(`${key}=([a-z_]+)`, "i"))?.[1]?.toLowerCase();
  const confidence = (["high", "medium", "low"] as const).find((c) => c === get("confidence")) ?? "medium";
  const topic = TOPICS.find((t) => t === get("topic")) ?? "other";
  const emergency = EMERGENCIES.find((e) => e === get("emergency")) ?? "none";
  const document = DOCUMENTS.find((d) => d === get("document")) ?? null;
  const stateCode = metaLine.match(/state=([a-z]{2})\b/i)?.[1]?.toUpperCase();
  const state = stateCode && STATE_BY_CODE[stateCode] ? stateCode : null;
  return { body: lines.join("\n"), confidence, topic, emergency, document, state };
}

/** Backup for the model's emergency flag, for the clearest English phrases. */
function keywordEmergency(text: string): EmergencyType {
  const t = text.toLowerCase();
  if (/\b(kill myself|suicid|end my life|hurt myself)\b/.test(t)) return "self_harm";
  if (/\b(he|she|they|my (husband|wife|partner|boyfriend|girlfriend|ex)) (is )?(hitting|beating|hurting|threatening)\b/.test(t)) return "violence";
  if (/\b(\bice\b is (here|outside|at)|detained|arrested by immigration|immigration (raid|is here|took))\b/.test(t)) return "immigration_detention";
  if (/\b(sleeping (outside|in my car)|nowhere to sleep|evicted today|locked out tonight)\b/.test(t)) return "homeless_tonight";
  return "none";
}

function cleanForSpeech(s: string) {
  return s
    .replace(/\*\*/g, "")
    .replace(/[*#`_>]/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function asString(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const blocked = guard(req, { route: "legal", perMinute: 20, maxBytes: 40_000 });
  if (blocked) return blocked;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[legal] ANTHROPIC_API_KEY is not set for this deployment's environment");
    return json<LegalResponse>({ ok: false, error: "not_configured" }, { status: 500 });
  }

  let body: LegalRequest;
  try {
    body = (await req.json()) as LegalRequest;
  } catch {
    return json<LegalResponse>({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const text = asString(body.text, MAX_TEXT);
  if (!text) return json<LegalResponse>({ ok: false, error: "empty" }, { status: 400 });
  const lang = LANGUAGE_BY_CODE[asString(body.language, 8)] ?? LANGUAGE_BY_CODE.en;
  // The state comes only from the conversation: the browser sends back the state
  // the person mentioned earlier. Declaro never looks up where anyone is.
  const knownState = STATE_BY_CODE[asString(body.state, 2).toUpperCase()]?.code ?? null;
  const viaVoice = body.viaVoice === true;

  const history = (Array.isArray(body.history) ? body.history : [])
    .slice(-MAX_HISTORY)
    .map((h) => ({ user: asString((h as { user?: unknown })?.user, MAX_TEXT), assistant: asString((h as { assistant?: unknown })?.assistant, MAX_TEXT) }))
    .filter((h) => h.user && h.assistant);

  const messages: Anthropic.MessageParam[] = [];
  for (const h of history) {
    messages.push({ role: "user", content: h.user });
    messages.push({ role: "assistant", content: h.assistant });
  }
  messages.push({ role: "user", content: text });

  const anthropic = new Anthropic({ apiKey });
  const answerFor = async (stateCode: string | null) => {
    const state = stateCode ? STATE_BY_CODE[stateCode] : null;
    const profile = getStateProfile(state?.code);
    const situation = [
      `LANGUAGE: Answer only in ${lang.name} (${lang.code}).${lang.script ? ` Write in ${lang.script}.` : ""}`,
      state ? `The person said they are in ${state.name}.` : "The person has not said which state they are in.",
      profile ? stateContext(profile) : state ? `No state reference is loaded for ${state.name}; rely on nationwide law and say state details should be checked with local legal aid.` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const msg = await anthropic.messages.create({
      model: MODEL,
      // Haiku 5.5 thinks by default and thinking counts toward max_tokens; low
      // effort keeps short spoken answers fast and leaves plenty of room.
      max_tokens: 4000,
      output_config: { effort: "low" },
      system: [
        { type: "text", text: `${SYSTEM_PROMPT}\n\n${FEDERAL_BASELINE}`, cache_control: { type: "ephemeral" } },
        { type: "text", text: situation },
      ],
      messages,
    });
    const raw = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("").trim();
    if (msg.stop_reason === "max_tokens") console.warn("[legal] answer hit max_tokens");
    return { raw, refused: msg.stop_reason === "refusal" || !raw, profile };
  };

  try {
    let result = await answerFor(knownState);
    if (result.refused) return json<LegalResponse>({ ok: false, error: "no_answer" }, { status: 502 });
    let meta = parseMeta(result.raw);

    // The person just told us their state (or a city in it), or said they're in a
    // different one: answer again with that state's law loaded, so this answer uses it.
    const state = meta.state ?? knownState;
    if (meta.state && meta.state !== knownState) {
      const again = await answerFor(meta.state);
      if (!again.refused) {
        result = again;
        meta = { ...parseMeta(again.raw), state: meta.state };
      }
    }

    const emergency = meta.emergency !== "none" ? meta.emergency : keywordEmergency(text);
    const answer = cleanForSpeech(meta.body);

    after(() => countQuestion({ state: state ?? undefined, language: lang.code, topic: meta.topic, viaVoice, firstInConversation: history.length === 0 }));

    return json<LegalResponse>({
      ok: true,
      text: answer,
      confidence: meta.confidence,
      topic: meta.topic,
      emergency,
      document: meta.document,
      resources: helpResources(result.profile, meta.topic, emergency),
      state,
    });
  } catch (err) {
    // Log the error type only. Never log what the person said.
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    // The API's own error text (e.g. "credit balance is too low") says what's wrong
    // with the account. It never contains what the person said.
    const reason = err instanceof Anthropic.APIError ? err.message.slice(0, 160) : err instanceof Error ? err.name : "unknown";
    console.error("[legal] model call failed", status ?? "", reason);
    const busy = status === 429 || status === 529;
    return json<LegalResponse>({ ok: false, error: busy ? "busy" : "failed" }, { status: busy ? 503 : 500 });
  }
}
