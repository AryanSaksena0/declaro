import en from "./i18n/en.json";

/**
 * Every piece of interface text, in English. All other languages are
 * translated ahead of time by scripts/translate-ui.mjs into
 * public/i18n/<code>.json, so switching language is instant and the browser
 * never calls an outside translation service.
 */
export const EN_STRINGS = en;

export type UiStrings = typeof en;
export type UiStringKey = keyof UiStrings;

/** Changes whenever the English text changes, so browsers fetch fresh translations. */
export const STRINGS_VERSION = (() => {
  const text = JSON.stringify(en);
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
})();

/** Fill {placeholders} in a string. */
export function fill(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
}

export function stateName(t: UiStrings, code: string) {
  return (t as Record<string, string>)[`state_${code}`] ?? code;
}
