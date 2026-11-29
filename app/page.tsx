"use client";

import { useCallback, useEffect, useState } from "react";
import { Setup } from "./components/Setup";
import { Conversation } from "./components/Conversation";
import { loadPrefs, savePref, forgetEverything, type Prefs } from "./lib/prefs";
import { useUiStrings } from "./lib/useUiStrings";
import { LANGUAGE_BY_CODE } from "./lib/languages";
import { STATE_BY_CODE } from "./lib/usStates";

type Screen = "loading" | "setup" | "talk";

export default function Home() {
  const [prefs, setPrefs] = useState<Prefs>({ language: null, state: null, readAloud: true });
  const [screen, setScreen] = useState<Screen>("loading");
  const { t } = useUiStrings(prefs.language);

  useEffect(() => {
    const p = loadPrefs();
    const language = p.language && LANGUAGE_BY_CODE[p.language] ? p.language : null;
    const state = p.state && STATE_BY_CODE[p.state] ? p.state : null;
    // A saved language means setup was finished before (state may be "not sure").
    queueMicrotask(() => {
      setPrefs({ ...p, language, state });
      setScreen(language ? "talk" : "setup");
    });
  }, []);

  useEffect(() => {
    const code = prefs.language ?? "en";
    document.documentElement.lang = code;
    document.documentElement.dir = LANGUAGE_BY_CODE[code]?.rtl ? "rtl" : "ltr";
  }, [prefs.language]);

  const setLanguage = useCallback((code: string) => {
    savePref("language", code);
    setPrefs((p) => ({ ...p, language: code }));
  }, []);
  const setState = useCallback((code: string | null) => {
    savePref("state", code);
    setPrefs((p) => ({ ...p, state: code }));
  }, []);
  const setReadAloud = useCallback((on: boolean) => {
    savePref("readAloud", on);
    setPrefs((p) => ({ ...p, readAloud: on }));
  }, []);
  const forget = useCallback(() => {
    forgetEverything();
    setPrefs({ language: null, state: null, readAloud: true });
    setScreen("setup");
  }, []);

  if (screen === "loading") return <div className="min-h-svh bg-paper" />;

  if (screen === "setup" || !prefs.language) {
    return (
      <Setup
        t={t}
        language={prefs.language}
        onLanguage={setLanguage}
        onDone={(state) => {
          setState(state);
          setScreen("talk");
        }}
      />
    );
  }

  return (
    <Conversation
      t={t}
      language={prefs.language}
      state={prefs.state}
      readAloud={prefs.readAloud}
      onLanguage={setLanguage}
      onState={setState}
      onReadAloud={setReadAloud}
      onForget={forget}
    />
  );
}
