/**
 * Anonymous usage counters, so Declaro can show real usage without tracking anyone.
 *
 * What is stored: plain tallies like "questions asked on 2026-11-28: 41",
 * "questions from New Jersey: 12", "questions in Spanish: 9", "housing questions: 7".
 * What is never stored: words people said, IP addresses, device IDs, cookies,
 * or anything that links one question to another or to a person.
 *
 * Storage is an Upstash Redis database added through the Vercel Marketplace.
 * If it isn't connected, every call silently does nothing.
 */

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export const countersEnabled = Boolean(url && token);

type Command = (string | number)[];

async function pipeline(commands: Command[]) {
  if (!countersEnabled) return null;
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    return (await res.json()) as { result: unknown }[];
  } catch {
    return null; // counting must never break or slow down an answer
  }
}

const day = () => new Date().toISOString().slice(0, 10);
const safe = (s: string | null | undefined, fallback: string) => (s && /^[a-z_]{1,32}$/i.test(s) ? s : fallback);

export function countQuestion(opts: { state?: string | null; language?: string | null; topic: string; viaVoice: boolean; firstInConversation: boolean }) {
  const d = day();
  const cmds: Command[] = [
    ["INCR", "declaro:total:questions"],
    ["HINCRBY", "declaro:daily:questions", d, 1],
    ["HINCRBY", "declaro:by_state", safe(opts.state, "unknown").toUpperCase(), 1],
    ["HINCRBY", "declaro:by_language", safe(opts.language, "unknown"), 1],
    ["HINCRBY", "declaro:by_topic", safe(opts.topic, "other"), 1],
    ["HINCRBY", "declaro:by_input", opts.viaVoice ? "voice" : "typed", 1],
  ];
  if (opts.firstInConversation) {
    cmds.push(["INCR", "declaro:total:conversations"], ["HINCRBY", "declaro:daily:conversations", d, 1]);
  }
  return pipeline(cmds);
}

export function countDocument(kind: string) {
  return pipeline([
    ["INCR", "declaro:total:documents"],
    ["HINCRBY", "declaro:by_document", safe(kind, "other"), 1],
  ]);
}

export async function readCounters() {
  const res = await pipeline([
    ["GET", "declaro:total:questions"],
    ["GET", "declaro:total:conversations"],
    ["GET", "declaro:total:documents"],
    ["HGETALL", "declaro:daily:questions"],
    ["HGETALL", "declaro:daily:conversations"],
    ["HGETALL", "declaro:by_state"],
    ["HGETALL", "declaro:by_language"],
    ["HGETALL", "declaro:by_topic"],
    ["HGETALL", "declaro:by_input"],
    ["HGETALL", "declaro:by_document"],
  ]);
  if (!res) return null;
  const num = (v: unknown) => Number(v ?? 0) || 0;
  const hash = (v: unknown) => {
    const arr = Array.isArray(v) ? (v as string[]) : [];
    const out: Record<string, number> = {};
    for (let i = 0; i + 1 < arr.length; i += 2) out[arr[i]] = Number(arr[i + 1]) || 0;
    return out;
  };
  const [q, c, docs, dq, dc, st, lang, topic, input, docKinds] = res.map((r) => r.result);
  return {
    totals: { questions: num(q), conversations: num(c), documents: num(docs) },
    dailyQuestions: hash(dq),
    dailyConversations: hash(dc),
    byState: hash(st),
    byLanguage: hash(lang),
    byTopic: hash(topic),
    byInput: hash(input),
    byDocument: hash(docKinds),
  };
}
