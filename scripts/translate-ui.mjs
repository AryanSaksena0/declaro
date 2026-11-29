#!/usr/bin/env node
/**
 * Translates all interface text (app/lib/i18n/en.json) into every language in
 * app/lib/i18n/languages.json, writing public/i18n/<code>.json.
 *
 * Incremental: only keys that are new or whose English changed since the last
 * run are re-translated (tracked in public/i18n/_source.json).
 *
 * Usage: node scripts/translate-ui.mjs [lang ...]   (reads ANTHROPIC_API_KEY from .env.local)
 */
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const en = JSON.parse(fs.readFileSync(path.join(root, "app/lib/i18n/en.json"), "utf8"));
const languages = JSON.parse(fs.readFileSync(path.join(root, "app/lib/i18n/languages.json"), "utf8"));
const outDir = path.join(root, "public/i18n");
const sourcePath = path.join(outDir, "_source.json");

if (!process.env.ANTHROPIC_API_KEY) {
  for (const line of fs.readFileSync(path.join(root, ".env.local"), "utf8").split("\n")) {
    const m = line.match(/^\s*ANTHROPIC_API_KEY\s*=\s*"?([^"\n]+)"?\s*$/);
    if (m) process.env.ANTHROPIC_API_KEY = m[1].trim();
  }
}

fs.mkdirSync(outDir, { recursive: true });
const previousSource = fs.existsSync(sourcePath) ? JSON.parse(fs.readFileSync(sourcePath, "utf8")) : {};
const changedKeys = new Set(Object.keys(en).filter((k) => previousSource[k] !== en[k]));

const client = new Anthropic();
// Default to the same model that writes Declaro's answers (cheap). Pass
// --model=claude-opus-5-5 for higher quality on rare languages (about 20x the cost).
const modelArg = process.argv.find((a) => a.startsWith("--model="));
const MODEL = modelArg ? modelArg.slice("--model=".length) : "claude-haiku-5-5";
const only = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--")));
const indexOnly = process.argv.includes("--index-only");
const translatedNow = new Set();
const targets = indexOnly ? [] : languages.filter((l) => l.code !== "en" && (only.size === 0 || only.has(l.code)));

const SYSTEM = `You translate the interface of Declaro, a free legal information website for people in the United States. Many users are immigrants with little schooling, so use natural, simple, warm everyday words that a neighbor would use, not formal or bureaucratic language. Keep the meaning exact and keep it short (buttons stay button-sized).
Rules:
- Keep placeholders like {state} and {n} exactly as they are.
- Keep these unchanged: Declaro, OpenAI, Anthropic, Claude, Vercel, ICE, HUD, EEOC, CFPB, RAINN, Childhelp, HTTPS, 911, 988, 211.
- Keys starting with "state_" are US state names: write the name the way people in that language normally write it (transliterate into the script if that's the normal practice, otherwise keep the English name).
- For agency and hotline names, translate the description so it's understandable; keep acronyms.
- Return ONLY a JSON object with exactly the same keys as the input, no commentary.`;

function chunk(keys, size) {
  const out = [];
  for (let i = 0; i < keys.length; i += size) out.push(keys.slice(i, i + size));
  return out;
}

async function translateBatch(lang, keys) {
  const payload = Object.fromEntries(keys.map((k) => [k, en[k]]));
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const msg = await client.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "low" },
        system: SYSTEM,
        messages: [
          {
            role: "user",
            content: `Translate the values into ${lang.name}${lang.script ? ` (write in ${lang.script})` : ""}.\n\n${JSON.stringify(payload, null, 1)}`,
          },
        ],
      });
      const text = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("");
      const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      const missing = keys.filter((k) => typeof parsed[k] !== "string" || !parsed[k].trim());
      if (missing.length) throw new Error(`missing ${missing.length} keys`);
      for (const k of keys) {
        const want = (en[k].match(/\{\w+\}/g) ?? []).sort().join();
        const got = (parsed[k].match(/\{\w+\}/g) ?? []).sort().join();
        if (want !== got) throw new Error(`placeholder mismatch in ${k}`);
      }
      return parsed;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

async function translateLanguage(lang) {
  const file = path.join(outDir, `${lang.code}.json`);
  const existing = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  const keys = Object.keys(en).filter((k) => !existing[k] || changedKeys.has(k));
  if (!keys.length) {
    translatedNow.add(lang.code);
    return `${lang.code}: up to date`;
  }
  const result = { ...existing };
  for (const batch of chunk(keys, 70)) Object.assign(result, await translateBatch(lang, batch));
  const ordered = Object.fromEntries(Object.keys(en).map((k) => [k, result[k]]));
  fs.writeFileSync(file, JSON.stringify(ordered, null, 1) + "\n");
  translatedNow.add(lang.code);
  return `${lang.code}: ${keys.length} strings`;
}

const queue = [...targets];
const failures = [];
async function worker() {
  while (queue.length) {
    const lang = queue.shift();
    try {
      console.log(await translateLanguage(lang));
    } catch (err) {
      failures.push(lang.code);
      console.error(`${lang.code}: FAILED (${err instanceof Error ? err.message : err})`);
    }
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

fs.writeFileSync(path.join(outDir, "en.json"), JSON.stringify(en, null, 1) + "\n");

// "Choose your language" in every language whose translation is COMPLETE. This
// file doubles as the list of languages offered in the app, so a language with
// any untranslated string is hidden rather than shown half in English.
const greetings = {};
for (const l of languages) {
  const f = path.join(outDir, `${l.code}.json`);
  if (!fs.existsSync(f)) continue;
  const bundle = JSON.parse(fs.readFileSync(f, "utf8"));
  const complete = Object.keys(en).every((k) => typeof bundle[k] === "string" && bundle[k].trim() && !(changedKeys.has(k) && l.code !== "en" && !translatedNow.has(l.code)));
  if (complete) greetings[l.code] = bundle.chooseLanguage;
}
fs.writeFileSync(path.join(root, "app/lib/i18n/greetings.json"), JSON.stringify(greetings, null, 1) + "\n");
if (!indexOnly && !failures.length && only.size === 0) fs.writeFileSync(sourcePath, JSON.stringify(en, null, 1) + "\n");
console.log(failures.length ? `Done with failures: ${failures.join(", ")}` : "Done.");
