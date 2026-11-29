"use client";

/**
 * The only things Declaro keeps on the device: the language and state the
 * person picked, and whether answers are read aloud. Never the conversation.
 */
const KEYS = { language: "declaro.language", state: "declaro.state", readAloud: "declaro.readAloud" } as const;

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked: preferences just won't persist */
  }
}

export type Prefs = { language: string | null; state: string | null; readAloud: boolean };

export function loadPrefs(): Prefs {
  return {
    language: read(KEYS.language),
    state: read(KEYS.state),
    readAloud: read(KEYS.readAloud) !== "0",
  };
}

export function savePref(key: keyof Prefs, value: string | boolean | null) {
  write(KEYS[key], typeof value === "boolean" ? (value ? "1" : "0") : value);
}

export function forgetEverything() {
  for (const k of Object.values(KEYS)) write(k, null);
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (k?.startsWith("declaro.")) window.localStorage.removeItem(k);
    }
  } catch {
    /* ignore */
  }
}

/** Cached interface translations (no personal data). */
export const uiCache = {
  get: (lang: string, version: string) => read(`declaro.ui.${lang}.${version}`),
  set: (lang: string, version: string, value: string) => write(`declaro.ui.${lang}.${version}`, value),
};
