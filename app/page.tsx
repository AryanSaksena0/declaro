"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Landing } from "./components/Landing";
import { LanguagePicker } from "./components/LanguagePicker";
import { Conversation } from "./components/Conversation";
import { Header } from "./components/Header";
import { Sheet } from "./components/Sheet";
import { StateList } from "./components/Pickers";
import { DocumentSheet } from "./components/DocumentSheet";
import { CheckIcon, ArrowIcon } from "./components/icons";
import { loadPrefs, savePref, forgetEverything, type Prefs } from "./lib/prefs";
import { useUiStrings } from "./lib/useUiStrings";
import { useConversation, type DocumentKind } from "./lib/useConversation";
import { AVAILABLE_LANGUAGES, LANGUAGE_BY_CODE } from "./lib/languages";
import { STATE_BY_CODE } from "./lib/usStates";

export default function Home() {
  const [prefs, setPrefs] = useState<Prefs & { loaded: boolean }>({ language: null, state: null, readAloud: true, loaded: false });
  const [guessedState, setGuessedState] = useState<string | null>(null);
  const [browserLanguage, setBrowserLanguage] = useState<string | null>(null);
  const [sheet, setSheet] = useState<null | "privacy" | "language" | "state">(null);
  const [doc, setDoc] = useState<DocumentKind | null>(null);

  useEffect(() => {
    const p = loadPrefs();
    queueMicrotask(() =>
      setPrefs({
        ...p,
        language: p.language && LANGUAGE_BY_CODE[p.language] ? p.language : null,
        state: p.state && STATE_BY_CODE[p.state] ? p.state : null,
        loaded: true,
      }),
    );
    // Until someone picks, show the page in their browser's language if it's ready.
    if (!p.language) queueMicrotask(() => setBrowserLanguage(browserLanguageGuess()));
    // Suggest a state from the connection's approximate region (not stored) until the person picks one.
    if (!p.state) {
      fetch("/api/where")
        .then((r) => r.json())
        .then((d: { state?: string | null }) => d?.state && setGuessedState(d.state))
        .catch(() => {});
    }
  }, []);

  const language = prefs.language ?? browserLanguage ?? "en";
  const state = prefs.state ?? guessedState;
  const { t, ready } = useUiStrings(language);
  const convo = useConversation({ t, language, state, readAloud: prefs.readAloud });

  // First visit: the language card comes up by itself about two seconds after the
  // page appears, unless the person has already started talking.
  const engaged = useRef(false);
  useEffect(() => {
    engaged.current = convo.listening || !!convo.busy || convo.turns.length > 0;
  });
  useEffect(() => {
    if (!prefs.loaded || prefs.language || !ready) return;
    const id = setTimeout(() => {
      if (!engaged.current) setSheet((s) => s ?? "language");
    }, 2000);
    return () => clearTimeout(id);
  }, [prefs.loaded, prefs.language, ready]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = LANGUAGE_BY_CODE[language]?.rtl ? "rtl" : "ltr";
    if (ready) document.title = t.pageTitle;
  }, [language, ready, t]);

  const setLanguage = useCallback((code: string) => {
    savePref("language", code);
    setPrefs((p) => ({ ...p, language: code }));
    window.scrollTo({ top: 0 });
  }, []);
  const setState = useCallback((code: string | null) => {
    savePref("state", code);
    setGuessedState(null);
    setPrefs((p) => ({ ...p, state: code }));
  }, []);
  const closeLanguage = useCallback(() => {
    // Closing the card without picking keeps the language on screen, so it doesn't ask again.
    if (!prefs.language) setLanguage(language);
    setSheet(null);
  }, [prefs.language, language, setLanguage]);
  const setReadAloud = useCallback((on: boolean) => {
    savePref("readAloud", on);
    setPrefs((p) => ({ ...p, readAloud: on }));
  }, []);

  if (!prefs.loaded) return <div className="min-h-svh bg-navy" />;
  if (!ready) {
    return (
      <div className="grid min-h-svh place-items-center bg-navy">
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-white/25 border-t-white" aria-label="Loading" />
      </div>
    );
  }

  const talking = convo.turns.length > 0;
  const header = (
    <Header
      t={t}
      language={language}
      state={state}
      onHome={() => convo.reset()}
      onState={() => setSheet("state")}
      onLanguage={() => setSheet("language")}
      onPrivacy={() => setSheet("privacy")}
      onNew={talking ? () => convo.reset() : undefined}
    />
  );
  const conversationText = convo.turns
    .filter((x) => x.answer)
    .map((x) => `Person: ${x.question}\nDeclaro: ${x.answer!.text}`)
    .join("\n\n");

  return (
    <>
      {talking ? (
        <Conversation t={t} convo={convo} header={header} readAloud={prefs.readAloud} onReadAloud={setReadAloud} onDocument={setDoc} />
      ) : (
        <Landing
          t={t}
          language={language}
          state={state}
          convo={convo}
          readAloud={prefs.readAloud}
          onReadAloud={setReadAloud}
          onLanguage={() => setSheet("language")}
          onState={() => setSheet("state")}
          onPrivacy={() => setSheet("privacy")}
        />
      )}

      <Sheet open={sheet === "state"} onClose={() => setSheet(null)} title={t.setupStateTitle} closeLabel={t.close} wide>
        <p className="mb-4 text-[16px] text-ink-2">{t.setupStateHint}</p>
        <StateList t={t} lang={language} selected={state} onPick={(code) => { setState(code); setSheet(null); }} />
      </Sheet>

      <LanguagePicker
        open={sheet === "language"}
        selected={language}
        closeLabel={t.close}
        onPick={(code) => {
          setLanguage(code);
          setSheet(null);
        }}
        onClose={closeLanguage}
      />

      <Sheet open={sheet === "privacy"} onClose={() => setSheet(null)} title={t.privacyTitle} closeLabel={t.close}>
        <ul className="flex flex-col gap-3">
          {[t.privacy1, t.privacy2, t.privacy3, t.privacy4, t.privacy5].map((p) => (
            <li key={p} className="flex gap-3 rounded-2xl bg-mist p-4 text-[16px] leading-relaxed text-ink">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green text-white">
                <CheckIcon className="h-4 w-4" />
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-col items-start gap-3">
          <a href="/privacy" className="inline-flex items-center gap-2 rounded-[10px] bg-navy px-5 py-3 text-[15px] font-bold text-white">
            {t.privacyMore}
            <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
          </a>
          <button
            type="button"
            onClick={() => {
              setSheet(null);
              convo.reset();
              forgetEverything();
              setGuessedState(null);
              setPrefs({ language: null, state: null, readAloud: true, loaded: true });
            }}
            className="text-[15px] font-semibold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            {t.forgetSettings}
          </button>
        </div>
      </Sheet>

      <DocumentSheet t={t} kind={doc} onClose={() => setDoc(null)} conversation={conversationText} language={language} state={state} />
    </>
  );
}

/** The browser's language, if Declaro's interface is ready in it. */
function browserLanguageGuess(): string | null {
  const nav = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase();
  const base = nav.split("-")[0];
  const code = nav.startsWith("zh-hk") || nav.startsWith("zh-tw") || base === "yue" ? "yue" : base === "fil" ? "tl" : base;
  return AVAILABLE_LANGUAGES.some((l) => l.code === code) ? code : null;
}
