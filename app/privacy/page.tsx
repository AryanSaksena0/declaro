import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "../components/icons";

export const metadata: Metadata = {
  title: "Privacy · Declaro",
  description: "Exactly what happens to what you say to Declaro, who can see it, and for how long.",
};

const LAST_UPDATED = "November 28, 2026";

function Row({ what, where, kept }: { what: string; where: string; kept: string }) {
  return (
    <tr className="border-b border-line align-top">
      <td className="py-3 pe-4 font-medium text-ink">{what}</td>
      <td className="py-3 pe-4 text-ink-2">{where}</td>
      <td className="py-3 text-ink-2">{kept}</td>
    </tr>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pb-20 pt-6 sm:px-6 sm:pt-10">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Back to Declaro">
          <Wordmark />
        </Link>
        <Link href="/" className="text-[14px] font-medium text-ink-2 hover:text-ink">
          ← Back
        </Link>
      </header>

      <h1 className="mt-12 font-serif text-[38px] leading-[1.1] tracking-[-0.015em] text-ink">How Declaro protects your privacy</h1>
      <p className="mt-3 text-[14px] text-muted">Last updated {LAST_UPDATED}</p>

      <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-ink-2">
        <p>
          People ask Declaro about immigration, abuse, eviction, and money. Those are things you might not want anyone to know.
          So Declaro is built to know as little about you as possible, and this page explains exactly where your words go.
          Declaro&apos;s code is public, so anyone can check that it works the way this page says.
        </p>
      </div>

      <h2 className="mt-12 font-serif text-[26px] text-ink">The short version</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        <li>No account, no name, no email, no phone number. Declaro never asks who you are.</li>
        <li>Declaro has no database of conversations. Your conversation lives only on your screen and disappears when you start over or close the page.</li>
        <li>No cookies, no advertising, no tracking pixels, no selling or sharing of data.</li>
        <li>Your name and address for letters are filled in on your own device and are never sent anywhere.</li>
        <li>To understand and answer you, Declaro uses two AI companies (OpenAI and Anthropic). Neither trains its AI on what you say, and their copies are deleted within 30 days at most.</li>
      </ul>

      <h2 className="mt-12 font-serif text-[26px] text-ink">Where your words go</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-t border-line text-start text-[15px]">
          <thead>
            <tr className="border-b border-line text-[12px] uppercase tracking-[0.12em] text-muted">
              <th className="py-2 pe-4 text-start font-semibold">What</th>
              <th className="py-2 pe-4 text-start font-semibold">Sent to</th>
              <th className="py-2 text-start font-semibold">How long it&apos;s kept</th>
            </tr>
          </thead>
          <tbody>
            <Row what="Your voice recording" where="OpenAI's speech-to-text service, to turn it into words" kept="Not kept. OpenAI does not keep audio sent to this service, and Declaro never saves it." />
            <Row what="Your question in words, your state, and the last few messages" where="Anthropic's Claude AI, to write the answer" kept="Not used to train AI. Deleted by Anthropic within 30 days." />
            <Row what="Declaro's answer (to read it aloud)" where="OpenAI's text-to-speech service" kept="Not used to train AI. OpenAI may keep it up to 30 days to check for abuse." />
            <Row what="Your conversation" where="Nowhere. It stays in your browser tab." kept="Erased when you start over or close the page." />
            <Row what="Your language, state, and read-aloud setting" where="Saved on your device only (browser storage)" kept="Until you choose “Forget my language and state” or clear your browser." />
            <Row what="Name and address on documents" where="Nowhere. Filled in on your device." kept="Never stored." />
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 font-serif text-[26px] text-ink">What Declaro counts</h2>
      <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-ink-2">
        <p>To know whether Declaro is helping people, it keeps simple tallies that can&apos;t identify anyone:</p>
        <ul className="list-disc space-y-2 ps-5 marker:text-accent">
          <li>Visits to the website, counted by Vercel Web Analytics without cookies. Vercel identifies a visit with a temporary code that is thrown away after 24 hours, and does not store IP addresses with the counts.</li>
          <li>Numbers like &ldquo;questions asked today&rdquo;, &ldquo;questions from New Jersey&rdquo;, &ldquo;questions in Spanish&rdquo;, or &ldquo;housing questions&rdquo;. Each is just a number going up by one. The words you said, your IP address, and anything that connects one question to another are never stored.</li>
        </ul>
      </div>

      <h2 className="mt-12 font-serif text-[26px] text-ink">How it&apos;s protected</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        <li>Everything travels over an encrypted connection (HTTPS).</li>
        <li>The website is locked so your browser can only send data to Declaro&apos;s own server, never directly to another company (a security rule called Content Security Policy).</li>
        <li>Declaro&apos;s server passes your words to the AI services and back without saving them. Its logs record only errors, never what you said, and are deleted after a short time.</li>
        <li>Answers are never stored in shared caches.</li>
        <li>Declaro does not send your IP address, location, or any ID to the AI companies.</li>
      </ul>

      <h2 className="mt-12 font-serif text-[26px] text-ink">Things to know</h2>
      <ul className="mt-4 list-disc space-y-2.5 ps-5 text-[17px] leading-relaxed text-ink-2 marker:text-accent">
        <li>Like any website, the company that hosts Declaro (Vercel) and your internet provider can see that your device connected to Declaro, but not what you said.</li>
        <li>If someone else uses your phone or computer, they could see an open conversation. Use “New conversation” or close the tab when you&apos;re done.</li>
        <li>The AI companies could be legally required to share data they still hold (for up to 30 days). Declaro itself has nothing to hand over: it doesn&apos;t keep conversations.</li>
        <li>Declaro gives legal information, not legal advice, and can make mistakes. For your situation, talk to a lawyer or legal aid.</li>
      </ul>

      <p className="mt-12 border-t border-line pt-5 text-[14px] leading-relaxed text-muted">
        Providers&apos; policies: OpenAI API data usage (platform.openai.com/docs/guides/your-data), Anthropic commercial terms and privacy (anthropic.com/legal), Vercel Web Analytics privacy (vercel.com/docs/analytics/privacy-policy).
      </p>
    </main>
  );
}
