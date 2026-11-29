# Declaro

Free legal information for anyone in the United States, in their own language. You say what happened out loud and hear your rights back. You don't need an account or a lawyer, and nothing you say is saved.

**Live:** https://declaro-seven.vercel.app

## What it does

- **Voice first.** Hold the button and talk (or tap to start and tap to send), in 50+ languages. Answers are read aloud and shown in large, plain text. Typing works too.
- **US law, state by state.** Answers draw on nationwide law (constitutional rights, immigration, benefits, housing, work, debt) plus a checked profile of your state. See [docs/LEGAL_DATA.md](docs/LEGAL_DATA.md) for what's covered and how it's verified.
- **Real help, not just words.** Every answer lists phone numbers and links for legal aid, hotlines, and agencies. They come from Declaro's checked list, never from the AI.
- **Documents.** Declaro can write a know-your-rights card, a letter to a landlord, a benefits appeal, or a demand letter from the conversation. Your name and address are added on your own device.
- **Private by design.** There is no database, no account, and no cookies. Conversations live only on your screen. See [/privacy](https://declaro-seven.vercel.app/privacy) for exactly where words go.

Declaro gives legal information, not legal advice.

## How it works

| Step | Service | Code |
| --- | --- | --- |
| Speech to text | OpenAI `gpt-4o-transcribe` | `app/api/transcribe` |
| Answer | Anthropic `claude-haiku-5-5` with nationwide and state reference material | `app/api/legal`, `app/lib/law` |
| Read aloud | OpenAI `gpt-4o-mini-tts` with a native-accent voice per language (`app/lib/server/voice.ts`) | `app/api/speak` |
| Documents | Anthropic `claude-haiku-5-5` | `app/api/document` |
| Interface translation | Pre-translated into every language ahead of time and served as static files | `app/lib/i18n/en.json` → `public/i18n/`, via `scripts/translate-ui.mjs` |
| State | Never looked up. The answer model notes the state only if the person mentions it (or a city in it); the browser keeps it in memory for that conversation | `app/api/legal` |
| Anonymous counts | Upstash Redis (optional) | `app/lib/server/counter.ts`, `/stats` |

Every API route rejects requests from other websites, limits request size and rate, and never logs what people say (`app/lib/server/guard.ts`). The site's Content Security Policy only lets the browser talk to Declaro's own server.

## Running it locally

```bash
npm install
cp .env.example .env.local   # then add your keys
npm run dev
```

Environment variables:

- `ANTHROPIC_API_KEY`: required.
- `OPENAI_API_KEY`: required, for voice in and out.
- `KV_REST_API_URL` and `KV_REST_API_TOKEN`: optional, for anonymous usage counts. These are added automatically when you connect Upstash Redis in Vercel.
- `STATS_KEY`: optional. If set, `/stats` requires `?key=<STATS_KEY>`.

## Changing interface text

Edit `app/lib/i18n/en.json`, then run the command below. It re-translates only the strings that are new or changed. Add a language in `app/lib/i18n/languages.json` the same way.

```bash
node scripts/translate-ui.mjs
```

## Updating the law

State research lives in `data/state-law/<STATE>.json`, with sources and notes. After editing or re-researching, run:

```bash
node scripts/build-state-index.mjs
```

Only fields listed as verified make it into what the AI reads. Nationwide material is in `app/lib/law/federal.ts`, and hotlines are in `app/lib/law/hotlines.ts`.
