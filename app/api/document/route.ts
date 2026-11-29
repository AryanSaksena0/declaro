import { after } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getStateProfile, stateContext } from "@/app/lib/law/profile";
import { LANGUAGE_BY_CODE } from "@/app/lib/languages";
import { STATE_BY_CODE } from "@/app/lib/usStates";
import { guard, json } from "@/app/lib/server/guard";
import { countDocument } from "@/app/lib/server/counter";

export const runtime = "nodejs";

type DocumentKind = "rights_card" | "landlord_letter" | "benefits_appeal" | "small_claims";
const KINDS: DocumentKind[] = ["rights_card", "landlord_letter", "benefits_appeal", "small_claims"];

type DocumentResponse = { ok: true; document: string } | { ok: false; error: string };

/**
 * Drafts a document from the conversation. The person's name and address are
 * NOT sent here: the model writes [[NAME]] and [[ADDRESS]] placeholders, and the
 * browser fills them in on the person's own device.
 */
const SYSTEM_PROMPT = `You write short, practical legal documents for people in the United States who cannot afford a lawyer. Write plain text only: no markdown, no asterisks, no bullet symbols. Use short paragraphs and clear, polite, firm language.

Where the person's name goes, write exactly [[NAME]]. Where their address goes, write exactly [[ADDRESS]]. Where a date goes, write exactly [[DATE]]. Where you need a detail you don't have (the landlord's name, the amount owed, a case number), write a short blank in square brackets like [LANDLORD NAME] for them to fill in. Never invent names, amounts, dates, or case numbers.

Use only laws and facts from the conversation and the STATE REFERENCE. Don't cite a statute section unless it appears in the reference. End every document with this line: "This is general legal information, not legal advice. Have a lawyer or legal aid review it before you use it."`;

const INSTRUCTIONS: Record<DocumentKind, string> = {
  rights_card: `Write a "Know Your Rights" card the person can keep on their phone and show or read if stopped by immigration officers or police. Title it "KNOW YOUR RIGHTS". Include: 4 to 6 short numbered rights that apply in their state, 3 short sentences they can say out loud (for example "I am exercising my right to remain silent."), 3 things not to do, and a line "Emergency contact: [NAME AND PHONE]". This is a card, not a letter: no greeting or signature. Mention the person only as "Prepared for [[NAME]]" at the top.`,
  landlord_letter: `Write a letter from the tenant to their landlord about the problem in the conversation (repairs, an illegal lockout or utility shutoff, harassment, or an improper eviction notice). Start with [[NAME]], [[ADDRESS]], and [[DATE]]. Address it to [LANDLORD NAME]. Describe the problem specifically, state the tenant's rights in plain words using the state reference, ask for a specific fix by a specific number of days (use a reasonable deadline such as 14 days unless the reference says otherwise), and say the tenant is keeping a copy. Sign off "Sincerely," and [[NAME]].`,
  benefits_appeal: `Write a request for a fair hearing (appeal) of a denied, reduced, or stopped benefit (for example SNAP or Medicaid) as described in the conversation. Start with [[NAME]], [[ADDRESS]], [[DATE]], and "Case number: [CASE NUMBER]". Address it to the agency that sent the notice ([AGENCY NAME AND ADDRESS]). Clearly say "I am requesting a fair hearing." Say which decision is being appealed and the date of the notice ([NOTICE DATE]), briefly explain why the decision is wrong based on the conversation, and, if benefits were cut off, ask that they continue while the appeal is pending. Ask for an interpreter if the person's language is not English. Sign off "Sincerely," and [[NAME]].`,
  small_claims: `Write a demand letter asking for money owed, as described in the conversation, before filing in small claims court. Start with [[NAME]], [[ADDRESS]], [[DATE]]. Address it to [NAME OF PERSON OR BUSINESS]. Explain what happened, the amount owed ([AMOUNT]) and why, set a deadline of 14 days to pay, and say that if it isn't paid the sender may file in small claims court. Sign off "Sincerely," and [[NAME]].`,
};

const asString = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const blocked = guard(req, { route: "document", perMinute: 6, maxBytes: 40_000 });
  if (blocked) return blocked;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return json<DocumentResponse>({ ok: false, error: "not_configured" }, { status: 500 });

  let body: { kind?: unknown; conversation?: unknown; language?: unknown; state?: unknown };
  try {
    body = await req.json();
  } catch {
    return json<DocumentResponse>({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const kind = KINDS.find((k) => k === body.kind);
  const conversation = asString(body.conversation, 12_000);
  if (!kind || !conversation) return json<DocumentResponse>({ ok: false, error: "bad_request" }, { status: 400 });
  const lang = LANGUAGE_BY_CODE[asString(body.language, 8)] ?? LANGUAGE_BY_CODE.en;
  const state = STATE_BY_CODE[asString(body.state, 2).toUpperCase()] ?? null;
  const profile = getStateProfile(state?.code);

  const languageRule =
    lang.code === "en"
      ? "Write the document in English."
      : `Write the document in English, because US offices and courts need English. Then add a line "TRANSLATION (${lang.name})" and a full translation in ${lang.name}${lang.script ? ` (${lang.script})` : ""} so the person understands it. Keep the [[NAME]], [[ADDRESS]], and [[DATE]] placeholders unchanged in both versions.`;

  const prompt = [
    INSTRUCTIONS[kind],
    languageRule,
    state ? `The person is in ${state.name}.` : "The person's state is unknown; use nationwide law only and leave a blank for the state.",
    profile ? stateContext(profile) : "",
    `CONVERSATION:\n${conversation}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 8000,
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });
    const out = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("").replace(/\r\n/g, "\n").replace(/\*\*/g, "").trim();
    if (msg.stop_reason === "refusal" || !out) return json<DocumentResponse>({ ok: false, error: "no_answer" }, { status: 502 });
    if (msg.stop_reason === "max_tokens") console.warn("[document] hit max_tokens");
    after(() => countDocument(kind));
    return json<DocumentResponse>({ ok: true, document: out });
  } catch (err) {
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    console.error("[document] model call failed", status ?? "", err instanceof Anthropic.APIError ? err.message.slice(0, 160) : err instanceof Error ? err.name : "unknown");
    return json<DocumentResponse>({ ok: false, error: status === 429 || status === 529 ? "busy" : "failed" }, { status: 500 });
  }
}
