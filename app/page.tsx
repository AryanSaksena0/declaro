"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";

// ─── Language System ───────────────────────────────────────────────────────────

type AppLanguage = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
};

const LANGUAGES: AppLanguage[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", flag: "🇰🇪" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹" },
  { code: "fa", name: "Dari/Persian", nativeName: "دری / فارسی", flag: "🇦🇫" },
  { code: "ti", name: "Tigrinya", nativeName: "ትግርኛ", flag: "🇪🇷" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", flag: "🇺🇦" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺" },
  { code: "am", name: "Amharic", nativeName: "አማርኛ", flag: "🇪🇹" },
  { code: "so", name: "Somali", nativeName: "Soomaali", flag: "🇸🇴" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇧🇩" },
  { code: "ur", name: "Urdu", nativeName: "اردو", flag: "🇵🇰" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹" },
  { code: "pl", name: "Polish", nativeName: "Polski", flag: "🇵🇱" },
  { code: "ro", name: "Romanian", nativeName: "Română", flag: "🇷🇴" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flag: "🇳🇱" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳" },
  { code: "th", name: "Thai", nativeName: "ภาษาไทย", flag: "🇹🇭" },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu", flag: "🇲🇾" },
  { code: "tl", name: "Filipino", nativeName: "Filipino", flag: "🇵🇭" },
  { code: "ha", name: "Hausa", nativeName: "Hausa", flag: "🇳🇬" },
  { code: "yo", name: "Yoruba", nativeName: "Yorùbá", flag: "🇳🇬" },
  { code: "ig", name: "Igbo", nativeName: "Igbo", flag: "🇳🇬" },
  { code: "ny", name: "Chichewa", nativeName: "Chichewa", flag: "🇲🇼" },
  { code: "rw", name: "Kinyarwanda", nativeName: "Kinyarwanda", flag: "🇷🇼" },
  { code: "ln", name: "Lingala", nativeName: "Lingála", flag: "🇨🇩" },
  { code: "my", name: "Burmese", nativeName: "မြန်မာဘာသာ", flag: "🇲🇲" },
  { code: "km", name: "Khmer", nativeName: "ភាសាខ្មែរ", flag: "🇰🇭" },
  { code: "ne", name: "Nepali", nativeName: "नेपाली", flag: "🇳🇵" },
  { code: "si", name: "Sinhala", nativeName: "සිංහල", flag: "🇱🇰" },
  { code: "ps", name: "Pashto", nativeName: "پښتو", flag: "🇦🇫" },
  { code: "ku", name: "Kurdish", nativeName: "Kurdî", flag: "🏳️" },
  { code: "az", name: "Azerbaijani", nativeName: "Azərbaycan", flag: "🇦🇿" },
  { code: "kk", name: "Kazakh", nativeName: "Қазақша", flag: "🇰🇿" },
  { code: "uz", name: "Uzbek", nativeName: "O'zbek", flag: "🇺🇿" },
  { code: "hy", name: "Armenian", nativeName: "Հայերեն", flag: "🇦🇲" },
  { code: "ka", name: "Georgian", nativeName: "ქართული", flag: "🇬🇪" },
  { code: "mn", name: "Mongolian", nativeName: "Монгол", flag: "🇲🇳" },
  { code: "lo", name: "Lao", nativeName: "ລາວ", flag: "🇱🇦" },
  { code: "sq", name: "Albanian", nativeName: "Shqip", flag: "🇦🇱" },
  { code: "sr", name: "Serbian", nativeName: "Српски", flag: "🇷🇸" },
  { code: "bs", name: "Bosnian", nativeName: "Bosanski", flag: "🇧🇦" },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski", flag: "🇭🇷" },
  { code: "mk", name: "Macedonian", nativeName: "Македонски", flag: "🇲🇰" },
  { code: "bg", name: "Bulgarian", nativeName: "Български", flag: "🇧🇬" },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina", flag: "🇸🇰" },
  { code: "cs", name: "Czech", nativeName: "Čeština", flag: "🇨🇿" },
  { code: "hu", name: "Hungarian", nativeName: "Magyar", flag: "🇭🇺" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", flag: "🇬🇷" },
  { code: "he", name: "Hebrew", nativeName: "עברית", flag: "🇮🇱" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", flag: "🇱🇰" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳" },
  { code: "fi", name: "Finnish", nativeName: "Suomi", flag: "🇫🇮" },
  { code: "sv", name: "Swedish", nativeName: "Svenska", flag: "🇸🇪" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", flag: "🇳🇴" },
  { code: "da", name: "Danish", nativeName: "Dansk", flag: "🇩🇰" },
];

// ─── All English strings that need translation ────────────────────────────────

const EN_STRINGS = {
  headline: "You Have Rights.\nNo Matter Where You're From.",
  subtitle: "Speak in any language. Hear your legal rights instantly. Free, private, and built for refugees, immigrants, and people who need it most.",
  cta: "Speak to Declaro Free →",
  badge: "Built for refugees, immigrants & displaced people worldwide",
  howItWorks: "How Declaro Works",
  step1Title: "Speak",
  step1Desc: "Hold the button and describe your situation in any language — Arabic, Spanish, Swahili, Dari, or any other.",
  step1Example: "e.g. Someone fleeing Sudan speaks Arabic about their asylum situation",
  step2Title: "Understand",
  step2Desc: "Declaro reasons about your legal rights based on your situation and location, anywhere in the world.",
  step2Example: "e.g. Declaro identifies asylum rights in a refugee-hosting country",
  step3Title: "Hear",
  step3Desc: "Get clear plain-language guidance spoken back to you in your language. No reading required.",
  step3Example: "e.g. Response in Arabic explaining the UNHCR registration process",
  whoHelps: "Who Declaro Helps",
  card1Title: "Refugees & Asylum Seekers",
  card1Desc: "Understand your rights to seek protection, the asylum process, and what happens at the border.",
  card2Title: "Language Barrier",
  card2Desc: "Get legal guidance in your native language — Arabic, Dari, Tigrinya, Swahili, and 50+ more.",
  card3Title: "Low Literacy",
  card3Desc: "No reading required. Speak your problem. Hear the answer. It's that simple.",
  card4Title: "No Lawyer Access",
  card4Desc: "Legal aid costs $200/hour. Declaro is free, instant, and available anywhere in the world.",
  stat1Title: "people forcibly displaced worldwide right now",
  stat2Title: "refugees have no access to legal information",
  stat3Title: "languages supported — speak and be understood",
  trustBar: "Powered by Claude AI • OpenAI Whisper • 50+ languages • Nothing stored • Always free",
  talkTitle: "Talk to Declaro",
  talkSubtitle: "Speak your situation in any language. Hear your rights instantly.",
  holdToSpeak: "Tap the microphone to speak",
  recording: "Recording… tap again to send",
  processing: "Processing…",
  private: "Private and secure. Nothing you say is stored.",
  conversation: "Conversation",
  clear: "Clear",
  placeholder: "Your conversation will appear here. Speak in any language — Declaro will respond in the same language.",
  topic1: "Asylum",
  topic2: "Detention Rights",
  topic3: "Border Crossing",
  topic4: "Domestic Violence",
  topic5: "Housing",
  topic6: "Food Aid",
  chip1: "I fled my country and need asylum",
  chip2: "Immigration stopped me, what are my rights?",
  chip3: "I have no papers, can I still get help?",
  changeLang: "Change Language",
  yourRights: "Your rights. Your voice.",
  freeBadge: "Free · Private · Any Language",
  footerTagline: "Declaro — Your rights. Your voice. Any language.",
  footerSub: "Built for refugees, immigrants, and displaced people worldwide. Free forever.",
  footerLegal: "Declaro provides legal information, not legal advice. If you are in immediate danger, call emergency services.",
  urgentSituation: "It sounds like you may be in an urgent situation.",
  dismiss: "Dismiss",
  findingResources: "Finding emergency resources…",
  landlordLetter: "Landlord Cease & Desist Letter",
  benefitsAppeal: "Benefits Appeal Letter",
  smallClaims: "Small Claims Demand Letter",
  rightsCard: "Know Your Rights Card",
  fillDetails: "Fill in your details and we'll draft a template for you.",
  close: "Close",
  yourName: "Your Name",
  yourAddress: "Your Address",
  fullName: "Full name",
  cityCountry: "City, Country",
  generateDoc: "Generate Document",
  generating: "Generating…",
  copyClipboard: "Copy to clipboard",
  downloadPdf: "Download as PDF",
  editDetails: "Edit details",
  legalDisclaimer: "General legal information only — not legal advice. Review with a licensed attorney before use.",
  micUnavailable: "Microphone not available in this browser.",
  errorMicUnavailable: "Microphone not available.",
  errorMicDenied: "Microphone permission denied.",
  errorCantHear: "I couldn't hear you. Try again a bit louder.",
  errorSomethingWrong: "Something went wrong.",
  errorUnknown: "Unknown error.",
  genLandlordBtn: "Generate Landlord Letter",
  genAppealBtn: "Generate Appeal Letter",
  genDemandBtn: "Generate Demand Letter",
  genRightsBtn: "Generate Know Your Rights Card",
  featuresTitle: "Built for People Who Need It Most",
  feature1Title: "No Reading Required — Ever",
  feature1Desc: "Declaro reads your rights out loud, in your language. Designed for low-literacy users and anyone who needs to hear — not read — their legal guidance. Every response is spoken back clearly in your native language.",
  feature2Title: "Instant Legal Documents",
  feature2Desc: "From Know Your Rights cards to landlord letters and benefits appeals — Declaro generates real legal documents based on your conversation, in seconds. Download, copy, or print them on the spot.",
};

type TranslatedStrings = typeof EN_STRINGS;

const LANG_STORAGE_KEY = "declaro_language";
const RTL_LANGS = new Set(["ar", "fa", "ur", "he", "ps"]);

// ─── Translation cache & fetcher ──────────────────────────────────────────────

const globalTranslationCache: Record<string, TranslatedStrings> = {};

async function translateAll(targetLang: string): Promise<TranslatedStrings> {
  if (targetLang === "en") return EN_STRINGS;
  if (globalTranslationCache[targetLang]) return globalTranslationCache[targetLang];

  const keys = Object.keys(EN_STRINGS) as (keyof TranslatedStrings)[];
  const values = Object.values(EN_STRINGS) as string[];

  const translated = await Promise.all(
    values.map(async (text) => {
      if (!text.match(/[a-zA-Z]/)) return text;
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
        const res = await fetch(url);
        const data = await res.json();
        const result = data?.[0]?.map((chunk: unknown[]) => chunk?.[0]).join("") ?? text;
        return result || text;
      } catch {
        return text;
      }
    })
  );

  const result = {} as TranslatedStrings;
  keys.forEach((key, i) => { result[key] = translated[i]; });
  globalTranslationCache[targetLang] = result;
  return result;
}

// ─── Language Selector ────────────────────────────────────────────────────────

function LanguageSelector({ onSelect }: { onSelect: (lang: AppLanguage) => void }) {
  const [search, setSearch] = useState("");
  const filtered = LANGUAGES.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.nativeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0a1628]/97 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="text-2xl font-extrabold tracking-[0.22em] text-white mb-3">DECLARO</div>
          <div className="text-xl font-bold text-white/95 mb-2">Choose your language</div>
          <div className="text-sm text-white/50">اختر لغتك • Elige tu idioma • Choisissez votre langue • Chagua lugha yako • भाषा चुनें</div>
        </div>
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search / بحث / Buscar / Rechercher..."
            className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-[#f59e0b]/60 focus:ring-2 focus:ring-[#f59e0b]/20"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 max-h-[55vh] overflow-y-auto pr-1 pb-1">
          {filtered.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                localStorage.setItem(LANG_STORAGE_KEY, lang.code);
                onSelect(lang);
              }}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/8 px-4 py-3.5 text-left transition hover:border-[#f59e0b]/60 hover:bg-white/15 active:scale-[0.98]"
            >
              <span className="text-2xl leading-none">{lang.flag}</span>
              <div>
                <div className="text-sm font-bold text-white leading-tight">{lang.nativeName}</div>
                <div className="text-xs text-white/40 mt-0.5">{lang.name}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="mt-5 text-center text-xs text-white/25">You can change this anytime from the menu</div>
      </div>
    </div>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

type Turn = {
  id: string;
  userText: string;
  userLanguage: string | null;
  assistantText: string;
  emergency?: boolean;
  emergencyType?: EmergencyType | null;
  documentType?: DocumentType | null;
  timestamp: Date;
  confidence?: ConfidenceLevel | null;
};

type TranscribeOk = { ok: true; text: string; language: string | null };
type TranscribeErr = { ok: false; error: string };
type EmergencyType = "domestic_violence" | "food_crisis" | "housing_crisis" | "immigration_detention" | "general_danger";
type DocumentType = "landlord_letter" | "benefits_appeal" | "small_claims" | "rights_card";
type ConfidenceLevel = "high" | "medium" | "low";
type LegalOk = { ok: true; text: string; emergency: boolean; emergencyType: EmergencyType | null; confidence: ConfidenceLevel };
type LegalErr = { ok: false; error: string };

// ─── Utilities ────────────────────────────────────────────────────────────────

function uid() { return `${Date.now()}-${Math.random().toString(16).slice(2)}`; }

function stripMarkdown(input: string) {
  return input.replace(/[*_`>#~]/g, "").replace(/\[(.*?)\]\((.*?)\)/g, "$1").replace(/\s{2,}/g, " ").trim();
}

function stripSpokenPrefixes(input: string) {
  return input.replace(/(language detected|detected language)\s*[:\-]?\s*[^\n]+/gi, "").replace(/^\s*[:\-]\s*/g, "").replace(/\s{2,}/g, " ").trim();
}

function formatTime(d: Date) { return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

function languageFlag(lang: string | null): string {
  if (!lang) return "";
  const map: Record<string, string> = {
    en: "🇺🇸", es: "🇪🇸", fr: "🇫🇷", ar: "🇸🇦", zh: "🇨🇳", pt: "🇵🇹",
    de: "🇩🇪", hi: "🇮🇳", ru: "🇷🇺", ja: "🇯🇵", ko: "🇰🇷", it: "🇮🇹",
    sw: "🇰🇪", tr: "🇹🇷", fa: "🇮🇷", ur: "🇵🇰", am: "🇪🇹", so: "🇸🇴", ti: "🇪🇷", bn: "🇧🇩",
  };
  return map[lang] ?? "🌐";
}

function confidenceBadge(c: ConfidenceLevel | null | undefined) {
  if (!c) return null;
  const map = {
    high: { label: "High confidence", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
    medium: { label: "Verify locally — laws vary", color: "text-amber-700 bg-amber-50 border-amber-200" },
    low: { label: "Complex — speak to a lawyer", color: "text-red-700 bg-red-50 border-red-200" },
  };
  const { label, color } = map[c];
  return (
    <div className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${color}`}>
      <div className={`h-1.5 w-1.5 rounded-full ${c === "high" ? "bg-emerald-500" : c === "medium" ? "bg-amber-500" : "bg-red-500"}`} />
      {label}
    </div>
  );
}

function scrollToApp() { document.getElementById("app")?.scrollIntoView({ behavior: "smooth", block: "start" }); }

function escapeHtml(s: string) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

const LOCATION_KEYWORDS: Record<string, string> = {
  "united states": "USA", "usa": "USA", "america": "USA", "california": "USA",
  "new york": "USA", "texas": "USA", "florida": "USA", "new jersey": "USA", "illinois": "USA",
  "turkey": "Turkey", "turkiye": "Turkey", "istanbul": "Turkey", "ankara": "Turkey",
  "germany": "Germany", "berlin": "Germany", "munich": "Germany",
  "kenya": "Kenya", "nairobi": "Kenya", "kakuma": "Kenya",
  "uganda": "Uganda", "kampala": "Uganda",
  "colombia": "Colombia", "bogota": "Colombia",
  "jordan": "Jordan", "amman": "Jordan",
  "lebanon": "Lebanon", "beirut": "Lebanon",
  "bangladesh": "Bangladesh", "dhaka": "Bangladesh",
  "mexico": "Mexico", "canada": "Canada", "france": "France",
  "uk": "UK", "england": "UK", "britain": "UK",
  "ethiopia": "Ethiopia", "sudan": "Sudan", "somalia": "Somalia",
  "syria": "Syria", "afghanistan": "Afghanistan", "iraq": "Iraq",
  "venezuela": "Venezuela", "haiti": "Haiti",
};

function detectLocation(text: string): string | null {
  const t = text.toLowerCase();
  for (const [keyword, country] of Object.entries(LOCATION_KEYWORDS)) {
    if (t.includes(keyword)) return country;
  }
  return null;
}

function detectDocumentType(userText: string, assistantText: string): DocumentType | null {
  const t = `${userText}\n\n${assistantText}`.toLowerCase();

  // Immigration / asylum — English + Spanish + French + Arabic + Hindi + Swahili
  if (/(immigration|deport|ice|detained|rights card|border|papers|asylum|refugee|undocumented|inmigración|deportar|asilo|refugiado|papeles|fronteira|asile|réfugié|frontière|لجوء|ترحيل|احتجاز|शरण|निर्वासन|uhamiaji|wakimbizi|mipaka)/i.test(t)) return "rights_card";

  // Benefits — English + Spanish + French
  if (/(benefits|denied|appeal|fair hearing|food stamps|assistance|aid|beneficios|denegado|apelación|ayuda|prestaciones|allocations|refusé|appel|aides)/i.test(t)) return "benefits_appeal";

  // Small claims — English + Spanish
  if (/(small claims|demand letter|owe me money|court for damages|reclamación|carta de demanda|me debe dinero)/i.test(t)) return "small_claims";

  // Landlord / housing — English + Spanish + French + Arabic + Hindi + Swahili
  if (/(landlord|evict|eviction|rent|habitability|heat|locks|notice|repair|utilities|casero|arrendador|desalojo|alquiler|reparación|agua|calefacción|propietaire|propriétaire|expulsion|loyer|réparation|مالك|إيجار|إخلاء|مياه|مكسور|मकान मालिक|किराया|बेदखल|पानी|mwenye nyumba|kodi|maji|kukimbia)/i.test(t)) return "landlord_letter";

  return null;
}

function MicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? ""} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v4a3 3 0 0 0 3 3Z" />
      <path d="M19 11a7 7 0 0 1-14 0" />
      <path d="M12 18v3" />
      <path d="M8 21h8" />
    </svg>
  );
}

function Spinner({ className }: { className?: string }) {
  return <div className={["h-12 w-12 rounded-full border-2 border-[#f59e0b]/30 border-t-[#f59e0b] animate-spin", className ?? ""].join(" ")} aria-label="Loading" />;
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-2 w-2 rounded-full bg-[#f59e0b]" style={{ animation: `typingBounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
      ))}
      <style>{`@keyframes typingBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>
    </div>
  );
}

function FadeIn({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className} style={{ animation: "fadeInUp 0.3s ease-out forwards" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
      {children}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Home() {
  const [isMounted, setIsMounted] = useState(false);
  const [appLang, setAppLang] = useState<AppLanguage | null>(null);
  const [showLangSelector, setShowLangSelector] = useState(false);
  const [t, setT] = useState<TranslatedStrings>(EN_STRINGS);
  const [isTranslating, setIsTranslating] = useState(false);
  const [canRecord, setCanRecord] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [location, setLocation] = useState<string | null>(null);
  const conversationRef = useRef<Turn[]>([]);

  type Resource = { label: string; phone: string };
  const [emergencyBanner, setEmergencyBanner] = useState<null | { open: boolean; emergencyType: EmergencyType; resources: Resource[] }>(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docIsGenerating, setDocIsGenerating] = useState(false);
  const [docResult, setDocResult] = useState<string | null>(null);
  const [docDocumentType, setDocDocumentType] = useState<DocumentType | null>(null);
  const [docSituation, setDocSituation] = useState<string>("");
  const [docUserName, setDocUserName] = useState("");
  const [docAddress, setDocAddress] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastObjectUrlRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const isRTL = RTL_LANGS.has(appLang?.code ?? "");

  const isBlocked = useMemo(
    () => isWorking || (isMounted && canRecord === false),
    [isMounted, canRecord, isWorking]
  );

  // Mount + restore saved language
  useEffect(() => {
    setIsMounted(true);
    setCanRecord(!!navigator.mediaDevices?.getUserMedia);
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved) {
      const found = LANGUAGES.find((l) => l.code === saved);
      if (found) {
        setAppLang(found);
        if (saved !== "en") {
          setIsTranslating(true);
          translateAll(saved).then((result) => {
            setT(result);
            setIsTranslating(false);
          });
        }
        return;
      }
    }
    setShowLangSelector(true);
    return () => {
      if (mediaRecorderRef.current?.state !== "inactive") mediaRecorderRef.current?.stop();
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (lastObjectUrlRef.current) URL.revokeObjectURL(lastObjectUrlRef.current);
    };
  }, []);

  // Translate when language changes
  useEffect(() => {
    if (!appLang) return;
    if (appLang.code === "en") { setT(EN_STRINGS); return; }
    setIsTranslating(true);
    translateAll(appLang.code).then((result) => {
      setT(result);
      setIsTranslating(false);
    });
  }, [appLang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isThinking]);

  useEffect(() => { conversationRef.current = turns; }, [turns]);

  const handleLangSelect = useCallback((lang: AppLanguage) => {
    setAppLang(lang);
    setShowLangSelector(false);
  }, []);

  async function startRecording() {
    setError(null); setDetectedLang(null);
    if (!isMounted || canRecord !== true) { setError(t.errorMicUnavailable); return; }
    if (isWorking) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data?.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        try {
          setIsRecording(false);
          mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          chunksRef.current = [];
          if (blob.size < 10000) {
            setError(t.errorCantHear);
            setIsWorking(false);
            return;
          }
          await runPipeline(blob);
        } catch (e) {
          setError(e instanceof Error ? e.message : t.errorUnknown);
          setIsWorking(false); setIsThinking(false);
        }
      };
      recorder.start();
      setIsRecording(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errorMicDenied);
      setIsRecording(false);
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }

  function stopRecording() {
    const r = mediaRecorderRef.current;
    if (!r || r.state === "inactive") return;
    r.stop();
  }

  function buildHistory() {
    return conversationRef.current.slice(-4).map((turn) => ({ user: turn.userText, assistant: turn.assistantText }));
  }

  async function runFullPipeline(userText: string, userLanguage: string | null, nextLocation: string | null, isFirstMessage: boolean) {
    setIsWorking(true); setIsThinking(true); setError(null);
    if (userLanguage) setDetectedLang(userLanguage);
    const turnId = uid();
    const timestamp = new Date();
    setTurns((prev) => [...prev, { id: turnId, userText, userLanguage, assistantText: "", timestamp, emergency: false, emergencyType: null, documentType: null, confidence: null }]);
    try {
      const lRes = await fetch("/api/legal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: userText, language: userLanguage, location: nextLocation, isFirstMessage, history: buildHistory() }),
      });
      const lJson = (await lRes.json()) as LegalOk | LegalErr;
      if (!lRes.ok || !lJson.ok) throw new Error(!lJson.ok ? lJson.error : "Legal response failed.");
      const assistantRaw = (lJson.text ?? "").trim();
      const assistantText = stripSpokenPrefixes(stripMarkdown(assistantRaw));
      const documentType = detectDocumentType(userText, assistantText);
      const confidence = lJson.confidence ?? "medium";
      const sRes = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: assistantText, language: userLanguage }),
      });
      if (!sRes.ok) { const detail = await sRes.json().catch(() => null); throw new Error(detail?.error || `Speech failed (${sRes.status}).`); }
      const audioBuf = await sRes.arrayBuffer();
      const outBlob = new Blob([audioBuf], { type: sRes.headers.get("content-type") || "audio/mpeg" });
      const url = URL.createObjectURL(outBlob);
      if (lastObjectUrlRef.current) URL.revokeObjectURL(lastObjectUrlRef.current);
      lastObjectUrlRef.current = url;
      setIsThinking(false);
      setTurns((prev) => prev.map((turn) => turn.id === turnId ? { ...turn, assistantText, emergency: lJson.emergency, emergencyType: lJson.emergencyType, documentType, confidence } : turn));
      if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = url; audioRef.current.currentTime = 0; await audioRef.current.play(); }
      else { await new Audio(url).play(); }
      if (lJson.emergency && lJson.emergencyType) {
        setEmergencyBanner({ open: true, emergencyType: lJson.emergencyType, resources: [] });
        try {
          const rRes = await fetch("/api/resources", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ emergencyType: lJson.emergencyType, location: nextLocation }) });
          const rJson = await rRes.json().catch(() => null);
          if (rRes.ok && rJson?.ok && Array.isArray(rJson?.resources)) setEmergencyBanner({ open: true, emergencyType: lJson.emergencyType, resources: rJson.resources });
        } catch { /* ignore */ }
      }
    } catch (e) {
      setIsThinking(false);
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setError(msg);
      setTurns((prev) => prev.map((turn) => turn.id === turnId ? { ...turn, assistantText: "Sorry — I couldn't process that right now." } : turn));
    } finally { setIsWorking(false); }
  }

  async function submitPromptChip(promptText: string) {
    if (isWorking) return;
    const detectedLocation = detectLocation(promptText);
    const nextLocation = detectedLocation ?? location;
    if (detectedLocation) setLocation(detectedLocation);
    await runFullPipeline(promptText, appLang?.code ?? "en", nextLocation, turns.length === 0);
  }

  async function runPipeline(audioBlob: Blob) {
    setIsWorking(true); setError(null);
    try {
      const form = new FormData();
      const ext = audioBlob.type.includes("mp4") ? "m4a" : audioBlob.type.includes("webm") ? "webm" : "audio";
      form.append("audio", new File([audioBlob], `recording.${ext}`, { type: audioBlob.type }));
      const tRes = await fetch("/api/transcribe", { method: "POST", body: form });
      const tJson = (await tRes.json()) as TranscribeOk | TranscribeErr;
      if (!tRes.ok || !tJson.ok) throw new Error(!tJson.ok ? tJson.error : "Transcription failed.");
      const userText = (tJson.text ?? "").trim();
      if (!userText) throw new Error(t.errorCantHear);
  
      // Always trust the user's explicitly selected language over Whisper's detection.
      // Whisper frequently confuses similar languages (e.g. Gujarati → Hindi).
      // The user chose their language from the picker — that is the ground truth.
      const userLanguage = appLang?.code ?? tJson.language ?? null;
  
      if (tJson.language) setDetectedLang(tJson.language); // still show what Whisper heard for info
      const detectedLocation = detectLocation(userText);
      const nextLocation = detectedLocation ?? location;
      if (detectedLocation) setLocation(detectedLocation);
      setIsWorking(false);
      await runFullPipeline(userText, userLanguage, nextLocation, turns.length === 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errorSomethingWrong);
      setIsWorking(false); setIsThinking(false);
    }
  }

  return (
    <div className="w-full bg-white text-[#1a1a2e]" dir={isRTL ? "rtl" : "ltr"}>

      {/* Translating overlay */}
      {isTranslating && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0a1628]/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 rounded-full border-2 border-[#f59e0b]/30 border-t-[#f59e0b] animate-spin" />
            <div className="text-sm font-semibold text-white/80">Translating…</div>
          </div>
        </div>
      )}

      {/* Language Selector */}
      {showLangSelector && <LanguageSelector onSelect={handleLangSelect} />}

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 w-full border-b border-black/5 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-baseline gap-2 sm:gap-3">
            <div className="text-lg font-extrabold tracking-[0.22em] text-[#1e3a5f]">DECLARO</div>
            <div className="hidden text-sm text-[#4a5568] sm:block">{t.yourRights}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLangSelector(true)}
              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f8f9fa] px-3 py-1.5 text-xs font-medium text-[#4a5568] hover:bg-[#f0f0f0] transition"
            >
              <span>{appLang?.flag ?? "🌐"}</span>
              <span className="hidden sm:inline">{appLang?.nativeName ?? "Language"}</span>
            </button>
            <div className="rounded-full bg-[#f59e0b] px-3 py-1.5 text-xs font-semibold text-white shadow-sm sm:px-4">
              {t.freeBadge}
            </div>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-[100svh] bg-white">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#1e3a5f]/8 via-[#f59e0b]/10 to-transparent blur-3xl sm:h-[780px] sm:w-[780px]" />
        </div>
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl items-center px-4 py-16 sm:px-6">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/30 bg-[#fff7ed] px-3 py-1.5 text-xs font-semibold text-[#b45309]">
                🌍 {t.badge}
              </div>
              <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-[#1e3a5f] sm:text-5xl lg:text-6xl">
                {t.headline.split("\n").map((line, i) => (
                  <span key={i}>{line}{i === 0 && <br />}</span>
                ))}
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-8 text-[#4a5568] sm:text-lg">
                {t.subtitle}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {["🇸🇦 Arabic", "🇪🇸 Spanish", "🇫🇷 French", "🇮🇳 Hindi", "🇹🇷 Turkish", "🇵🇹 Portuguese", "🇰🇪 Swahili", "🇺🇸 English", "+60 more"].map((l) => (
                  <span key={l} className="rounded-full border border-black/10 bg-[#f8f9fa] px-3 py-1 text-xs font-medium text-[#6b7280]">{l}</span>
                ))}
              </div>
              <div className="mt-8 sm:mt-10">
                <button type="button" onClick={scrollToApp}
                  className="inline-flex items-center justify-center rounded-full bg-[#f59e0b] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.99] sm:px-7 sm:py-3.5">
                  {t.cta}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-center lg:justify-end">
              <div className="relative grid h-56 w-56 place-items-center sm:h-72 sm:w-72">
                <div className="absolute inset-0 rounded-full bg-[#f59e0b]/10 blur-2xl" />
                <div className="absolute inset-[-10px] rounded-full ring-2 ring-[#f59e0b]/40 animate-[pulse_5s_ease-in-out_infinite]" />
                <div className="grid h-44 w-44 place-items-center rounded-full bg-white shadow-[0_12px_40px_rgba(30,58,95,0.12)] ring-1 ring-black/5 sm:h-56 sm:w-56">
                  <MicIcon className="h-12 w-12 text-[#1e3a5f] sm:h-16 sm:w-16" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-[#f8f9fa]">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {[
              { value: "123M", title: t.stat1Title, source: "UNHCR, 2024" },
              { value: "1 in 3", title: t.stat2Title, source: "International Rescue Committee, 2023" },
              { value: "50+", title: t.stat3Title, source: "OpenAI Whisper" },
            ].map((s) => (
              <div key={s.value} className="rounded-2xl bg-white p-5 shadow-[0_12px_35px_rgba(30,58,95,0.08)] ring-1 ring-black/5 sm:p-6">
                <div className="text-3xl font-extrabold text-[#f59e0b] sm:text-4xl">{s.value}</div>
                <div className="mt-2 text-sm font-semibold text-[#1e3a5f] sm:text-base">{s.title}</div>
                <div className="mt-1 text-xs text-[#4a5568]">{s.source}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <div className="bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-3 text-center text-xs font-medium text-[#4a5568] sm:px-6">
          {t.trustBar}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="text-center text-2xl font-extrabold text-[#1e3a5f] sm:text-3xl lg:text-4xl">
            {t.howItWorks}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-6">
            {[
              { n: "1", title: t.step1Title, desc: t.step1Desc, example: t.step1Example },
              { n: "2", title: t.step2Title, desc: t.step2Desc, example: t.step2Example },
              { n: "3", title: t.step3Title, desc: t.step3Desc, example: t.step3Example },
            ].map((step) => (
              <div key={step.n} className="rounded-2xl bg-white p-5 shadow-[0_12px_35px_rgba(30,58,95,0.08)] ring-1 ring-black/5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-[#f59e0b] text-sm font-bold text-white sm:h-10 sm:w-10">{step.n}</div>
                  <div className="text-base font-bold text-[#1e3a5f] sm:text-lg">{step.title}</div>
                </div>
                <div className="mt-3 text-sm leading-7 text-[#4a5568]">{step.desc}</div>
                <div className="mt-2 text-xs italic text-[#6b7280] sm:text-sm">{step.example}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHO DECLARO HELPS */}
      <section className="bg-[#f8f9fa]">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="text-center text-2xl font-extrabold text-[#1e3a5f] sm:text-3xl">{t.whoHelps}</h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: "🛂", title: t.card1Title, desc: t.card1Desc },
              { icon: "🌐", title: t.card2Title, desc: t.card2Desc },
              { icon: "📵", title: t.card3Title, desc: t.card3Desc },
              { icon: "⚖️", title: t.card4Title, desc: t.card4Desc },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl bg-white p-5 shadow-[0_8px_25px_rgba(30,58,95,0.07)] ring-1 ring-black/5">
                <div className="text-2xl">{c.icon}</div>
                <div className="mt-3 text-sm font-bold text-[#1e3a5f]">{c.title}</div>
                <div className="mt-2 text-xs leading-6 text-[#4a5568]">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
        </section>

{/* VOICE + DOCUMENTS FEATURE HIGHLIGHT */}
<section className="bg-white">
  <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
    <h2 className="text-center text-2xl font-extrabold text-[#1e3a5f] sm:text-3xl">{t.featuresTitle}</h2>
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
      <div className="rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-[#2d5a8e] p-6 text-white shadow-[0_12px_35px_rgba(30,58,95,0.2)]">
        <div className="text-3xl mb-4">🔊</div>
        <div className="text-lg font-extrabold mb-2">{t.feature1Title}</div>
        <div className="text-sm leading-7 text-white/80">{t.feature1Desc}</div>
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] p-6 text-white shadow-[0_12px_35px_rgba(245,158,11,0.2)]">
        <div className="text-3xl mb-4">📄</div>
        <div className="text-lg font-extrabold mb-2">{t.feature2Title}</div>
        <div className="text-sm leading-7 text-white/80">{t.feature2Desc}</div>
      </div>
    </div>
  </div>
</section>

{/* APP SECTION */}
      <section id="app" className="bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-[#1e3a5f] sm:text-3xl lg:text-4xl">{t.talkTitle}</h2>
            <div className="mt-2 text-sm text-[#4a5568] sm:text-base">{t.talkSubtitle}</div>
          </div>

          <div className="mt-8 flex flex-col items-center sm:mt-10">
            <div className="w-full max-w-3xl rounded-3xl bg-white p-5 shadow-[0_18px_60px_rgba(30,58,95,0.10)] ring-1 ring-black/5 sm:p-8">
              <div className="flex flex-col items-center gap-5 sm:gap-6">

                {/* Prompt chips */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[t.chip1, t.chip2, t.chip3].map((p) => (
                    <button key={p} type="button" disabled={isWorking} onClick={() => submitPromptChip(p)}
                      className="rounded-full border border-[#f59e0b]/35 bg-[#fff7ed] px-3 py-1.5 text-xs font-semibold text-[#b45309] transition hover:bg-[#fff3de] disabled:opacity-60">
                      {p}
                    </button>
                  ))}
                </div>

                {/* Location + language row */}
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  {location && (
                    <div className="flex items-center gap-1 rounded-full border border-black/10 bg-[#f8f9fa] px-2.5 py-1 text-xs font-semibold text-[#1e3a5f]">
                      🌍 {location}
                    </div>
                  )}
                  {detectedLang && (
                    <div className="flex items-center gap-1 rounded-full border border-black/10 bg-[#f8f9fa] px-2.5 py-1 text-xs font-medium text-[#4a5568]"
                      style={{ animation: "fadeInUp 0.3s ease-out" }}>
                      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}`}</style>
                      {languageFlag(detectedLang)} {detectedLang.toUpperCase()} detected
                    </div>
                  )}
                </div>

                {/* Mic button */}
                <div className="relative grid place-items-center">
                  <div className="pointer-events-none absolute inset-[-26px] rounded-full ring-2 ring-[#f59e0b]/25 shadow-[0_0_40px_rgba(245,158,11,0.18)]" />
                  {isRecording && (
                    <>
                      <div className="pointer-events-none absolute inset-[-18px] rounded-full ring-2 ring-[#ef4444]/70 animate-pulse" />
                      <div className="pointer-events-none absolute inset-[-38px] rounded-full bg-[#ef4444]/10 blur-2xl animate-pulse" />
                    </>
                  )}
                  <button type="button" disabled={isBlocked}
                    onClick={() => { if (isRecording) { stopRecording(); } else { startRecording(); } }}
                    className="relative grid h-28 w-28 place-items-center rounded-full bg-white shadow-[0_14px_40px_rgba(30,58,95,0.14)] ring-1 ring-black/5 transition active:scale-[0.985] disabled:opacity-60 sm:h-32 sm:w-32"
                    aria-label={isWorking ? t.processing : isRecording ? t.recording : t.holdToSpeak}>
                    {isWorking ? <Spinner /> : <MicIcon className="h-10 w-10 text-[#1e3a5f] sm:h-12 sm:w-12" />}
                  </button>
                </div>

                <div className="text-center">
                  <div className="text-sm font-semibold text-[#1e3a5f]">
                    {isWorking ? t.processing : isRecording ? t.recording : t.holdToSpeak}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {[t.topic1, t.topic2, t.topic3, t.topic4, t.topic5, t.topic6].map((p) => (
                      <div key={p} className="rounded-full border border-[#f59e0b]/40 bg-[#fff7ed] px-3 py-1 text-xs font-medium text-[#b45309]">{p}</div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#9ca3af]">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    {t.private}
                  </div>
                </div>

                {error && <div className="w-full rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
                {isMounted && canRecord === false && (
                  <div className="w-full rounded-2xl border border-black/10 bg-[#f8f9fa] px-4 py-3 text-sm text-[#4a5568]">{t.micUnavailable}</div>
                )}
              </div>
            </div>

            {/* Conversation */}
            <div className="mt-8 w-full max-w-4xl sm:mt-10">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-bold text-[#1e3a5f]">{t.conversation}</div>
                <button type="button" onClick={() => { setTurns([]); conversationRef.current = []; setDetectedLang(null); setLocation(null); }}
                  className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[#1e3a5f] shadow-sm hover:bg-[#f8f9fa]">
                  {t.clear}
                </button>
              </div>

              {/* Emergency banner */}
              {emergencyBanner?.open && (
                <FadeIn>
                  <div className="mb-3 rounded-2xl border border-red-200 bg-red-50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="text-sm font-bold text-red-900">⚠️ {t.urgentSituation}</div>
                      <button type="button" onClick={() => setEmergencyBanner((prev) => prev ? { ...prev, open: false } : prev)}
                        className="rounded-full border border-red-200 bg-white/60 px-3 py-1 text-xs font-semibold text-red-800 hover:bg-white">
                        {t.dismiss}
                      </button>
                    </div>
                    <div className="mt-3 text-sm text-red-800">
                      {emergencyBanner.resources.length === 0 ? (
                        <div className="mt-2 text-xs font-semibold text-red-700">{t.findingResources}</div>
                      ) : (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {emergencyBanner.resources.map((r) => (
                            <a key={r.phone + r.label} href={`tel:${r.phone}`}
                              className="rounded-full border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-800 hover:bg-red-50">
                              {r.label}: {r.phone}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </FadeIn>
              )}

              <div className="flex flex-col gap-3">
                {turns.length === 0 && !isThinking ? (
                  <div className="rounded-2xl bg-white p-5 text-sm text-[#4a5568] shadow-sm ring-1 ring-black/5">{t.placeholder}</div>
                ) : (
                  <>
                    {turns.map((turn) => (
                      <div key={turn.id} className="flex flex-col gap-3">
                        <FadeIn className="self-end max-w-[88%] sm:max-w-[92%]">
                          <div className="rounded-2xl bg-[#1e3a5f] px-4 py-3 text-sm text-white shadow-md">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] text-white/70">
                              <span>You {languageFlag(turn.userLanguage)}</span>
                              <span>·</span>
                              <span>{formatTime(turn.timestamp)}</span>
                            </div>
                            <div className="whitespace-pre-wrap">{turn.userText}</div>
                          </div>
                        </FadeIn>
                        {turn.assistantText && (
                          <FadeIn className="self-start max-w-[88%] sm:max-w-[92%]">
                            <div className="rounded-2xl border-l-4 border-[#f59e0b] bg-white px-4 py-3 text-sm text-[#1e3a5f] shadow-sm ring-1 ring-black/5">
                              <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[#4a5568]">
                                <span>Declaro</span>
                                <span>·</span>
                                <span>{formatTime(turn.timestamp)}</span>
                              </div>
                              <div className="whitespace-pre-wrap">{stripMarkdown(turn.assistantText)}</div>
                              {confidenceBadge(turn.confidence)}
                            </div>
                          </FadeIn>
                        )}
                        {turn.documentType && turn.assistantText && (
                          <FadeIn className="self-start mt-1">
                            <button type="button" disabled={isWorking}
                              onClick={() => { setDocDocumentType(turn.documentType ?? null); setDocSituation(turn.userText); setDocUserName(""); setDocAddress(""); setDocResult(null); setDocIsGenerating(false); setDocModalOpen(true); }}
                              className="rounded-full border border-[#f59e0b]/50 bg-[#fff7ed] px-4 py-2 text-xs font-semibold text-[#b45309] shadow-sm hover:bg-[#fff3de] disabled:opacity-60">
                              {turn.documentType === "landlord_letter" && `✉️ ${t.genLandlordBtn}`}
                              {turn.documentType === "benefits_appeal" && `📄 ${t.genAppealBtn}`}
                              {turn.documentType === "small_claims" && `⚖️ ${t.genDemandBtn}`}
                              {turn.documentType === "rights_card" && `🛡️ ${t.genRightsBtn}`}
                            </button>
                          </FadeIn>
                        )}
                      </div>
                    ))}
                    {isThinking && (
                      <div className="self-start max-w-[88%] rounded-2xl border-l-4 border-[#f59e0b] bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-black/5">
                        <div className="mb-1 text-[11px] text-[#4a5568]">Declaro</div>
                        <TypingDots />
                      </div>
                    )}
                  </>
                )}
                <div ref={bottomRef} />
              </div>
            </div>
          </div>

          {/* Document modal */}
          {docModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4">
              <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-[0_25px_100px_rgba(0,0,0,0.25)] ring-1 ring-black/10">
                <div className="flex items-start justify-between gap-4 border-b border-black/5 p-5">
                  <div>
                    <div className="text-base font-extrabold text-[#1e3a5f]">
                      {docDocumentType === "landlord_letter" && `✉️ ${t.landlordLetter}`}
                      {docDocumentType === "benefits_appeal" && `📄 ${t.benefitsAppeal}`}
                      {docDocumentType === "small_claims" && `⚖️ ${t.smallClaims}`}
                      {docDocumentType === "rights_card" && `🛡️ ${t.rightsCard}`}
                    </div>
                    <div className="mt-1 text-sm text-[#4a5568]">{t.fillDetails}</div>
                  </div>
                  <button type="button" onClick={() => setDocModalOpen(false)}
                    className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-semibold text-[#1e3a5f] hover:bg-[#f8f9fa]">
                    {t.close}
                  </button>
                </div>
                <div className="p-5">
                  {!docResult ? (
                    <div className="flex flex-col gap-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-[#1e3a5f]">{t.yourName}</span>
                          <input value={docUserName} onChange={(e) => setDocUserName(e.target.value)}
                            className="rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-sm text-[#1a1a2e] outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
                            placeholder={t.fullName} />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-[#1e3a5f]">{t.yourAddress}</span>
                          <input value={docAddress} onChange={(e) => setDocAddress(e.target.value)}
                            className="rounded-xl border border-black/10 bg-[#f8f9fa] px-3 py-2 text-sm text-[#1a1a2e] outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
                            placeholder={t.cityCountry} />
                        </label>
                      </div>
                      <button type="button" disabled={!docDocumentType || docIsGenerating}
                        onClick={async () => {
                          if (!docDocumentType) return;
                          setDocIsGenerating(true); setDocResult(null);
                          try {
                            const rRes = await fetch("/api/document", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documentType: docDocumentType, situation: docSituation, location, userName: docUserName, address: docAddress }) });
                            const rJson = await rRes.json();
                            if (!rRes.ok || !rJson?.ok) throw new Error(rJson?.error || "Document generation failed.");
                            setDocResult(rJson.document ?? "");
                          } catch (e) { setError(e instanceof Error ? e.message : "Failed to generate the document."); }
                          finally { setDocIsGenerating(false); }
                        }}
                        className="inline-flex items-center justify-center rounded-full bg-[#f59e0b] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:shadow-md disabled:opacity-60">
                        {docIsGenerating ? t.generating : t.generateDoc}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="rounded-2xl border border-black/8 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-[#f59e0b]/20 bg-gradient-to-r from-[#fff7ed] to-white px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-[#f59e0b]" />
                            <span className="text-xs font-extrabold tracking-wider text-[#1e3a5f]">DECLARO</span>
                            <div className="h-3 w-px bg-black/10" />
                            <span className="text-xs text-[#4a5568]">
                              {docDocumentType === "landlord_letter" && t.landlordLetter}
                              {docDocumentType === "benefits_appeal" && t.benefitsAppeal}
                              {docDocumentType === "small_claims" && t.smallClaims}
                              {docDocumentType === "rights_card" && t.rightsCard}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#9ca3af]">{new Date().toLocaleDateString()}</span>
                        </div>
                        <pre className="max-h-[50vh] overflow-auto px-5 py-4 text-xs leading-6 text-[#1a1a2e] font-sans whitespace-pre-wrap">{docResult}</pre>
                        <div className="border-t border-black/5 bg-[#f8f9fa] px-5 py-2 text-[10px] text-[#9ca3af]">
                          {t.legalDisclaimer}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(docResult); } catch { setError("Copy failed in this browser."); } }}
                          className="rounded-full border border-[#f59e0b]/40 bg-[#fff7ed] px-4 py-2 text-xs font-semibold text-[#b45309] hover:bg-[#fff3de]">
                          {t.copyClipboard}
                        </button>
                        <button type="button"
                          onClick={() => {
                            const win = window.open("", "_blank");
                            if (!win) return;
                            win.document.write(`<html><head><title>Declaro — Legal Document</title><style>body{font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;padding:48px;max-width:720px;margin:0 auto;color:#1a1a2e}pre{white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.9}.header{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;padding-bottom:16px;border-bottom:2px solid #f59e0b}.logo{font-weight:900;letter-spacing:0.2em;color:#1e3a5f;font-size:15px}.date{font-size:11px;color:#9ca3af}.footer{margin-top:36px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:11px;color:#9ca3af;line-height:1.6}@media print{body{padding:24px}}</style></head><body><div class="header"><div class="logo">DECLARO</div><div class="date">${new Date().toLocaleDateString()}</div></div><pre>${escapeHtml(docResult)}</pre><div class="footer">${t.legalDisclaimer}</div></body></html>`);
                            win.document.close(); win.focus(); win.print();
                          }}
                          className="rounded-full bg-[#f59e0b] px-4 py-2 text-xs font-semibold text-white hover:opacity-95">
                          {t.downloadPdf}
                        </button>
                        <button type="button" onClick={() => setDocResult(null)}
                          className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-[#4a5568] hover:bg-[#f8f9fa]">
                          {t.editDetails}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <audio ref={audioRef} className="hidden" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#1e3a5f]">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 text-center sm:px-6 sm:py-10">
          <div className="text-sm font-semibold text-white">{t.footerTagline}</div>
          <div className="mt-2 text-xs text-white/70 sm:text-sm">
            {t.footerSub}<br />{t.footerLegal}
          </div>
        </div>
      </footer>
    </div>
  );
}