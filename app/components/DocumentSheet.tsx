"use client";

import { useEffect, useMemo, useState } from "react";
import type { UiStrings } from "@/app/lib/strings";
import { Sheet } from "./Sheet";
import { LockIcon } from "./icons";

export type DocumentKind = "rights_card" | "landlord_letter" | "benefits_appeal" | "small_claims";

const TITLES: Record<DocumentKind, keyof UiStrings> = {
  rights_card: "docRightsCard",
  landlord_letter: "docLandlordLetter",
  benefits_appeal: "docBenefitsAppeal",
  small_claims: "docSmallClaims",
};

const escapeHtml = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");

type Props = {
  t: UiStrings;
  kind: DocumentKind | null;
  onClose: () => void;
  conversation: string;
  language: string;
  state: string | null;
};

/**
 * The server drafts the document with [[NAME]] / [[ADDRESS]] / [[DATE]] blanks.
 * The person's name and address are typed here and filled in only on this
 * device; they are never sent to Declaro or any AI service.
 */
export function DocumentSheet({ t, kind, onClose, conversation, language, state }: Props) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setDraft(null);
      setStatus("idle");
      setCopied(false);
    });
  }, [kind]);

  const filled = useMemo(() => {
    if (!draft) return "";
    const today = new Date().toLocaleDateString(language === "en" ? "en-US" : language, { year: "numeric", month: "long", day: "numeric" });
    return draft
      .replaceAll("[[NAME]]", name.trim() || "[YOUR NAME]")
      .replaceAll("[[ADDRESS]]", address.trim() || "[YOUR ADDRESS]")
      .replaceAll("[[DATE]]", today);
  }, [draft, name, address, language]);

  const generate = async () => {
    if (!kind) return;
    setStatus("working");
    try {
      const res = await fetch("/api/document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, conversation, language, state }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error();
      setDraft(String(data.document));
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  const print = () => {
    const win = window.open("", "_blank", "noopener=no");
    if (!win) return;
    win.document.write(
      `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(kind ? t[TITLES[kind]] : "")}</title><style>body{font-family:Georgia,'Times New Roman',serif;max-width:680px;margin:48px auto;padding:0 24px;color:#14233d;line-height:1.7;font-size:15px}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><pre>${escapeHtml(filled)}</pre></body></html>`,
    );
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Sheet open={!!kind} onClose={onClose} title={kind ? t[TITLES[kind]] : ""} closeLabel={t.close} wide>
      <p className="flex items-start gap-2 text-[15px] leading-relaxed text-ink-2">
        <LockIcon className="mt-1 h-4 w-4 shrink-0 text-ok" />
        {t.docIntro}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink-2">{t.yourName}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" className="rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink-2">{t.yourAddress}</span>
          <input value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="off" className="rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent" />
        </label>
      </div>

      {!draft ? (
        <div className="mt-5">
          <button
            type="button"
            onClick={generate}
            disabled={status === "working" || !conversation}
            className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-[15px] font-semibold text-paper transition disabled:opacity-50"
          >
            {status === "working" ? t.generating : t.generate}
          </button>
          {status === "error" && <p className="mt-3 text-[14px] text-danger">{t.errorGeneric}</p>}
        </div>
      ) : (
        <div className="mt-5">
          <pre className="thin-scroll max-h-[45svh] overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-paper px-5 py-4 font-serif text-[15px] leading-[1.7] text-ink">{filled}</pre>
          <p className="mt-2 text-[12px] leading-snug text-muted">{t.docDisclaimer}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(filled);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  /* clipboard blocked */
                }
              }}
              className="rounded-full border border-line-strong px-4 py-2.5 text-[14px] font-medium text-ink"
            >
              {copied ? t.copied : t.copy}
            </button>
            <button type="button" onClick={print} className="rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-paper">
              {t.print}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
