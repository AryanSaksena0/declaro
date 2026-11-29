export type AppLanguage = {
  code: string;
  name: string;
  nativeName: string;
  rtl?: boolean;
  /** Writing-system hint for the model, so it never answers in a look-alike script. */
  script?: string;
};

/**
 * Languages people in the US most often need legal help in, then the rest.
 * Order matters: it's the order shown in the picker.
 */
export const LANGUAGES: AppLanguage[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "zh", name: "Chinese (Mandarin)", nativeName: "中文（普通话）", script: "Simplified Chinese characters (简体中文)" },
  { code: "yue", name: "Chinese (Cantonese)", nativeName: "粵語", script: "Traditional Chinese characters, Cantonese wording" },
  { code: "tl", name: "Tagalog / Filipino", nativeName: "Tagalog" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt" },
  { code: "ar", name: "Arabic", nativeName: "العربية", rtl: true, script: "Arabic script" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "ht", name: "Haitian Creole", nativeName: "Kreyòl ayisyen" },
  { code: "ko", name: "Korean", nativeName: "한국어", script: "Korean Hangul" },
  { code: "ru", name: "Russian", nativeName: "Русский", script: "Cyrillic" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", script: "Devanagari" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", script: "Cyrillic" },
  { code: "fa", name: "Dari / Persian", nativeName: "دری / فارسی", rtl: true, script: "Persian script" },
  { code: "ps", name: "Pashto", nativeName: "پښتو", rtl: true, script: "Pashto script" },
  { code: "ur", name: "Urdu", nativeName: "اردو", rtl: true, script: "Urdu script" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", script: "Bengali script" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", script: "Gurmukhi (not Gujarati, not Hindi)" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", script: "Gujarati script (not Punjabi, not Hindi)" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", script: "Devanagari" },
  { code: "so", name: "Somali", nativeName: "Soomaali" },
  { code: "am", name: "Amharic", nativeName: "አማርኛ", script: "Ethiopic" },
  { code: "ti", name: "Tigrinya", nativeName: "ትግርኛ", script: "Ethiopic" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili" },
  { code: "my", name: "Burmese", nativeName: "မြန်မာဘာသာ", script: "Myanmar script" },
  { code: "km", name: "Khmer", nativeName: "ភាសាខ្មែរ", script: "Khmer script" },
  { code: "lo", name: "Lao", nativeName: "ລາວ", script: "Lao script" },
  { code: "ja", name: "Japanese", nativeName: "日本語", script: "Japanese kanji and kana" },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", script: "Greek" },
  { code: "he", name: "Hebrew", nativeName: "עברית", rtl: true, script: "Hebrew script" },
  { code: "hy", name: "Armenian", nativeName: "Հայերեն", script: "Armenian script" },
  { code: "ka", name: "Georgian", nativeName: "ქართული", script: "Georgian script" },
  { code: "ro", name: "Romanian", nativeName: "Română" },
  { code: "sq", name: "Albanian", nativeName: "Shqip" },
  { code: "bs", name: "Bosnian", nativeName: "Bosanski" },
  { code: "sr", name: "Serbian", nativeName: "Српски", script: "Serbian Cyrillic" },
  { code: "uz", name: "Uzbek", nativeName: "Oʻzbek" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", script: "Tamil script" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", script: "Telugu script" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", script: "Malayalam script" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", script: "Devanagari" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia" },
  { code: "th", name: "Thai", nativeName: "ภาษาไทย", script: "Thai script" },
  { code: "yo", name: "Yoruba", nativeName: "Yorùbá" },
  { code: "ha", name: "Hausa", nativeName: "Hausa" },
  { code: "ig", name: "Igbo", nativeName: "Igbo" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Kinyarwanda" },
  { code: "ln", name: "Lingala", nativeName: "Lingála" },
  { code: "ku", name: "Kurdish", nativeName: "Kurdî" },
];

export const LANGUAGE_BY_CODE: Record<string, AppLanguage> = Object.fromEntries(LANGUAGES.map((l) => [l.code, l]));

/**
 * Languages the speech-to-text model accepts as a `language` hint (ISO-639-1/3).
 * A hint stops it from mixing up close languages (e.g. Gujarati vs Hindi).
 * Languages not listed are transcribed with automatic detection instead.
 */
export const TRANSCRIBE_HINT_CODES = new Set([
  "en", "es", "zh", "yue", "tl", "vi", "ar", "fr", "ht", "ko", "ru", "pt", "hi", "uk", "fa", "ps", "ur",
  "bn", "pa", "gu", "ne", "so", "am", "sw", "my", "km", "lo", "ja", "pl", "tr", "it", "de", "el", "he",
  "hy", "ka", "ro", "sq", "bs", "sr", "uz", "ta", "te", "ml", "mr", "id", "th", "yo", "ha", "ln",
]);
