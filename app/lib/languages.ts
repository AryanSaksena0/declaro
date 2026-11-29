import list from "./i18n/languages.json";
import greetings from "./i18n/greetings.json";

export type AppLanguage = {
  code: string;
  name: string;
  nativeName: string;
  /** ISO 3166 country code for the flag shown next to the language (a recognition aid, not a nationality). */
  flag: string;
  rtl?: boolean;
  /** Writing-system hint for the model, so it never answers in a look-alike script. */
  script?: string;
};

/** Languages people in the US most often need legal help in, in picker order. */
export const LANGUAGES: AppLanguage[] = list;

export const LANGUAGE_BY_CODE: Record<string, AppLanguage> = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));

/**
 * Languages whose interface translation is finished (public/i18n/<code>.json).
 * Only these are offered, so nobody picks a language and gets English screens.
 */
export const AVAILABLE_LANGUAGES: AppLanguage[] = LANGUAGES.filter((l) => l.code in greetings);

/**
 * Languages the speech-to-text model accepts as a `language` hint (ISO-639-1).
 * A hint stops it from mixing up close languages (e.g. Gujarati vs Hindi).
 * Languages not listed are transcribed with automatic detection instead.
 */
export const TRANSCRIBE_HINT_CODES = new Set([
  "en", "es", "zh", "tl", "vi", "ar", "fr", "ht", "ko", "ru", "pt", "hi", "uk", "fa", "ps", "ur",
  "bn", "pa", "gu", "ne", "so", "am", "sw", "my", "km", "lo", "ja", "pl", "tr", "it", "de", "el", "he",
  "hy", "ka", "ro", "sq", "bs", "sr", "uz", "ta", "te", "ml", "mr", "id", "th", "yo", "ha", "ln",
]);
