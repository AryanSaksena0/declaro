import type { AppLanguage } from "@/app/lib/languages";

/**
 * Where each language's voice should sound like it's from. Picked for the
 * communities in the US who speak it most (e.g. Mexican Spanish, Southern
 * Vietnamese, Bangladeshi Bengali, Brazilian Portuguese).
 */
const ACCENT: Record<string, string> = {
  en: "the United States, with a clear, neutral American accent",
  es: "Mexico, with a natural Mexican Spanish accent (Latin American Spanish, not Spain)",
  zh: "mainland China, with standard Mandarin (Putonghua) pronunciation",
  yue: "Hong Kong, speaking Cantonese (never Mandarin)",
  tl: "Manila, speaking natural Tagalog/Filipino",
  vi: "Southern Vietnam (Saigon), with a natural Southern accent",
  ar: "the Levant, reading Modern Standard Arabic with clear, natural native pronunciation",
  fr: "a French-speaking country, with standard native French pronunciation",
  ht: "Port-au-Prince, speaking Haitian Creole (Kreyòl), not French",
  ko: "Seoul, with standard Korean pronunciation",
  ru: "Moscow, with standard Russian pronunciation",
  pt: "Brazil, with a natural Brazilian Portuguese accent (not Portugal)",
  hi: "Delhi, with natural North Indian Hindi pronunciation",
  uk: "Kyiv, speaking Ukrainian (never Russian)",
  fa: "Kabul or Tehran, with natural native Persian (Dari/Farsi) pronunciation",
  ps: "Afghanistan, speaking Pashto",
  ur: "Karachi or Lahore, with natural Pakistani Urdu pronunciation",
  bn: "Dhaka, Bangladesh, with natural Bengali pronunciation",
  pa: "Indian Punjab, with natural Punjabi pronunciation",
  gu: "Gujarat, India",
  ne: "Kathmandu, Nepal",
  so: "Somalia (Mogadishu)",
  am: "Addis Ababa, Ethiopia",
  ti: "Asmara, Eritrea, speaking Tigrinya (not Amharic)",
  sw: "East Africa (Kenya or Tanzania), speaking standard Swahili",
  my: "Yangon, Myanmar",
  km: "Phnom Penh, Cambodia",
  lo: "Vientiane, Laos, speaking Lao (not Thai)",
  ja: "Tokyo, with standard Japanese pronunciation",
  pl: "Poland",
  tr: "Istanbul, with standard Turkish pronunciation",
  it: "Italy, with standard Italian pronunciation",
  de: "Germany, with standard German pronunciation",
  el: "Athens, Greece",
  he: "Israel, with natural modern Hebrew pronunciation",
  hy: "Yerevan, speaking Eastern Armenian",
  ka: "Tbilisi, Georgia",
  ro: "Romania",
  sq: "Albania or Kosovo",
  bs: "Sarajevo, Bosnia",
  sr: "Belgrade, Serbia",
  uz: "Tashkent, Uzbekistan",
  ta: "Tamil Nadu, India",
  te: "Andhra Pradesh or Telangana, India",
  ml: "Kerala, India",
  mr: "Maharashtra (Pune or Mumbai), India",
  id: "Jakarta, Indonesia",
  th: "Bangkok, Thailand",
  yo: "southwest Nigeria (Lagos or Ibadan), speaking Yoruba with correct tones",
  ha: "northern Nigeria (Kano), speaking Hausa",
  ig: "southeast Nigeria, speaking Igbo with correct tones",
  rw: "Kigali, Rwanda",
  ln: "Kinshasa, speaking Lingala",
  ku: "Kurdistan, speaking Kurmanji Kurdish",
};

/**
 * How the voice should sound: a native speaker of the person's language, with
 * that community's accent, calm and a little slow. This is what stops answers in
 * other languages from sounding like an American reading a translation.
 */
export function voiceInstructions(lang: AppLanguage): string {
  const from = ACCENT[lang.code] ?? `a place where ${lang.name} is the everyday language`;
  const english = lang.code === "en";
  return [
    `Voice: a warm, calm, trustworthy person who grew up speaking ${lang.name} in ${from}. Sound like a kind community legal-aid worker explaining something to a neighbor who is worried.`,
    english
      ? "Accent: clear, friendly American English."
      : `Language and accent: speak only ${lang.name}, with the native accent, rhythm and intonation of ${from}. Never use an American or English accent, and never sound like a foreigner reading a translation.`,
    english
      ? "Pronunciation: say numbers and names clearly."
      : `Pronunciation: say every word, number and place name the way native ${lang.name} speakers do. Say English names and acronyms (like ICE, 911 or a US state) the way a ${lang.name} speaker living in the US would.`,
    "Pace: a little slower than normal conversation, with short pauses between sentences, so someone who is stressed or new to the language can follow.",
  ].join("\n");
}
