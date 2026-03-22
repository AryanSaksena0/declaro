"use client";

import { useState, useEffect } from "react";

export type AppLanguage = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  ui: {
    headline: string;
    subtitle: string;
    cta: string;
    holdToSpeak: string;
    recording: string;
    processing: string;
    howItWorks: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    talkTitle: string;
    talkSubtitle: string;
    private: string;
    conversation: string;
    clear: string;
    placeholder: string;
    topics: string[];
    chips: string[];
  };
};

export const LANGUAGES: AppLanguage[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇺🇸",
    ui: {
      headline: "You Have Rights.\nNo Matter Where You're From.",
      subtitle: "Speak in any language. Hear your legal rights instantly. Free, private, and built for refugees, immigrants, and people who need it most.",
      cta: "Speak to Declaro Free →",
      holdToSpeak: "Hold the microphone to speak",
      recording: "Recording… release to send",
      processing: "Processing…",
      howItWorks: "How Declaro Works",
      step1Title: "Speak",
      step1Desc: "Hold the button and describe your situation in any language.",
      step2Title: "Understand",
      step2Desc: "Declaro reasons about your legal rights based on your situation and location.",
      step3Title: "Hear",
      step3Desc: "Get clear plain-language guidance spoken back to you in your language.",
      talkTitle: "Talk to Declaro",
      talkSubtitle: "Speak your situation. Hear your rights.",
      private: "Private and secure. Nothing you say is stored.",
      conversation: "Conversation",
      clear: "Clear",
      placeholder: "Your conversation will appear here. Speak in any language.",
      topics: ["Asylum", "Detention Rights", "Border Crossing", "Domestic Violence", "Housing", "Food Aid"],
      chips: ["I fled my country and need asylum", "Immigration stopped me, what are my rights?", "I have no papers, can I still get help?"],
    },
  },
  {
    code: "ar",
    name: "Arabic",
    nativeName: "العربية",
    flag: "🇸🇦",
    ui: {
      headline: "لديك حقوق.\nبغض النظر عن مكان قدومك.",
      subtitle: "تحدث بأي لغة. اسمع حقوقك القانونية فورًا. مجاني وخاص ومصمم للاجئين والمهاجرين.",
      cta: "تحدث إلى Declaro مجانًا ←",
      holdToSpeak: "اضغط على الميكروفون للتحدث",
      recording: "جارٍ التسجيل… أطلق للإرسال",
      processing: "جارٍ المعالجة…",
      howItWorks: "كيف يعمل Declaro",
      step1Title: "تحدث",
      step1Desc: "اضغط على الزر وصف وضعك بأي لغة.",
      step2Title: "فهم",
      step2Desc: "يحلل Declaro حقوقك القانونية بناءً على وضعك وموقعك.",
      step3Title: "اسمع",
      step3Desc: "احصل على إرشادات واضحة بلغتك.",
      talkTitle: "تحدث إلى Declaro",
      talkSubtitle: "صف وضعك. اسمع حقوقك.",
      private: "خاص وآمن. لا يتم تخزين ما تقوله.",
      conversation: "المحادثة",
      clear: "مسح",
      placeholder: "ستظهر محادثتك هنا. تحدث بأي لغة.",
      topics: ["اللجوء", "حقوق الاحتجاز", "عبور الحدود", "العنف المنزلي", "السكن", "مساعدات الغذاء"],
      chips: ["فررت من بلدي وأحتاج اللجوء", "أوقفتني الجهات الأمنية، ما حقوقي؟", "ليس لدي أوراق، هل يمكنني الحصول على مساعدة؟"],
    },
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    flag: "🇪🇸",
    ui: {
      headline: "Tienes Derechos.\nSin Importar De Dónde Eres.",
      subtitle: "Habla en cualquier idioma. Escucha tus derechos legales al instante. Gratis, privado y hecho para refugiados e inmigrantes.",
      cta: "Habla con Declaro Gratis →",
      holdToSpeak: "Mantén presionado el micrófono para hablar",
      recording: "Grabando… suelta para enviar",
      processing: "Procesando…",
      howItWorks: "Cómo Funciona Declaro",
      step1Title: "Habla",
      step1Desc: "Mantén presionado el botón y describe tu situación en cualquier idioma.",
      step2Title: "Entiende",
      step2Desc: "Declaro analiza tus derechos legales según tu situación y ubicación.",
      step3Title: "Escucha",
      step3Desc: "Recibe orientación clara en tu idioma.",
      talkTitle: "Habla con Declaro",
      talkSubtitle: "Describe tu situación. Escucha tus derechos.",
      private: "Privado y seguro. Nada de lo que dices se almacena.",
      conversation: "Conversación",
      clear: "Limpiar",
      placeholder: "Tu conversación aparecerá aquí. Habla en cualquier idioma.",
      topics: ["Asilo", "Derechos de Detención", "Cruce Fronterizo", "Violencia Doméstica", "Vivienda", "Ayuda Alimentaria"],
      chips: ["Huí de mi país y necesito asilo", "Inmigración me detuvo, ¿cuáles son mis derechos?", "No tengo papeles, ¿puedo recibir ayuda?"],
    },
  },
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    flag: "🇫🇷",
    ui: {
      headline: "Vous Avez Des Droits.\nPeu Importe D'où Vous Venez.",
      subtitle: "Parlez dans n'importe quelle langue. Entendez vos droits légaux instantanément. Gratuit, privé et conçu pour les réfugiés et immigrants.",
      cta: "Parlez à Declaro Gratuitement →",
      holdToSpeak: "Maintenez le micro pour parler",
      recording: "Enregistrement… relâchez pour envoyer",
      processing: "Traitement en cours…",
      howItWorks: "Comment Fonctionne Declaro",
      step1Title: "Parlez",
      step1Desc: "Maintenez le bouton et décrivez votre situation dans n'importe quelle langue.",
      step2Title: "Comprendre",
      step2Desc: "Declaro analyse vos droits légaux selon votre situation et localisation.",
      step3Title: "Écoutez",
      step3Desc: "Recevez des conseils clairs dans votre langue.",
      talkTitle: "Parlez à Declaro",
      talkSubtitle: "Décrivez votre situation. Entendez vos droits.",
      private: "Privé et sécurisé. Rien de ce que vous dites n'est stocké.",
      conversation: "Conversation",
      clear: "Effacer",
      placeholder: "Votre conversation apparaîtra ici. Parlez dans n'importe quelle langue.",
      topics: ["Asile", "Droits de Détention", "Passage Frontalier", "Violence Domestique", "Logement", "Aide Alimentaire"],
      chips: ["J'ai fui mon pays et j'ai besoin d'asile", "L'immigration m'a arrêté, quels sont mes droits?", "Je n'ai pas de papiers, puis-je obtenir de l'aide?"],
    },
  },
  {
    code: "tr",
    name: "Turkish",
    nativeName: "Türkçe",
    flag: "🇹🇷",
    ui: {
      headline: "Haklarınız Var.\nNereden Geldiğinizden Bağımsız.",
      subtitle: "Herhangi bir dilde konuşun. Yasal haklarınızı anında duyun. Ücretsiz, gizli ve mülteciler için yapıldı.",
      cta: "Declaro ile Ücretsiz Konuşun →",
      holdToSpeak: "Konuşmak için mikrofona basılı tutun",
      recording: "Kaydediliyor… göndermek için bırakın",
      processing: "İşleniyor…",
      howItWorks: "Declaro Nasıl Çalışır",
      step1Title: "Konuşun",
      step1Desc: "Düğmeye basılı tutun ve durumunuzu herhangi bir dilde anlatın.",
      step2Title: "Anlayın",
      step2Desc: "Declaro durumunuza ve konumunuza göre yasal haklarınızı analiz eder.",
      step3Title: "Dinleyin",
      step3Desc: "Kendi dilinizde net rehberlik alın.",
      talkTitle: "Declaro ile Konuşun",
      talkSubtitle: "Durumunuzu anlatın. Haklarınızı duyun.",
      private: "Özel ve güvenli. Söyledikleriniz saklanmaz.",
      conversation: "Konuşma",
      clear: "Temizle",
      placeholder: "Konuşmanız burada görünecek. Herhangi bir dilde konuşun.",
      topics: ["Sığınma", "Gözaltı Hakları", "Sınır Geçişi", "Aile İçi Şiddet", "Konut", "Gıda Yardımı"],
      chips: ["Ülkemden kaçtım ve sığınma hakkı istiyorum", "Göçmenlik beni durdurdu, haklarım nelerdir?", "Belgem yok, yardım alabilir miyim?"],
    },
  },
  {
    code: "sw",
    name: "Swahili",
    nativeName: "Kiswahili",
    flag: "🇰🇪",
    ui: {
      headline: "Una Haki.\nBila Kujali Unatoka Wapi.",
      subtitle: "Zungumza kwa lugha yoyote. Sikia haki zako za kisheria mara moja. Bure, ya faragha, na imejengwa kwa wakimbizi na wahamiaji.",
      cta: "Zungumza na Declaro Bure →",
      holdToSpeak: "Shikilia kipaza sauti kuzungumza",
      recording: "Inarekodiwa… acha kutuma",
      processing: "Inachakatwa…",
      howItWorks: "Jinsi Declaro Inavyofanya Kazi",
      step1Title: "Zungumza",
      step1Desc: "Shikilia kitufe na elezea hali yako kwa lugha yoyote.",
      step2Title: "Elewa",
      step2Desc: "Declaro inachambua haki zako za kisheria kulingana na hali yako na mahali ulipo.",
      step3Title: "Sikiliza",
      step3Desc: "Pata mwongozo wazi katika lugha yako.",
      talkTitle: "Zungumza na Declaro",
      talkSubtitle: "Elezea hali yako. Sikia haki zako.",
      private: "Ya faragha na salama. Hakuna unachosema kinachohifadhiwa.",
      conversation: "Mazungumzo",
      clear: "Futa",
      placeholder: "Mazungumzo yako yataonekana hapa. Zungumza kwa lugha yoyote.",
      topics: ["Hifadhi", "Haki za Kizuizini", "Kuvuka Mpaka", "Ukatili wa Nyumbani", "Makazi", "Msaada wa Chakula"],
      chips: ["Nilikimbia nchi yangu nahitaji hifadhi", "Uhamiaji walinisimamisha, haki zangu ni zipi?", "Sina nyaraka, je ninaweza kupata msaada?"],
    },
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी",
    flag: "🇮🇳",
    ui: {
      headline: "आपके अधिकार हैं।\nचाहे आप कहीं से भी हों।",
      subtitle: "किसी भी भाषा में बोलें। अपने कानूनी अधिकार तुरंत सुनें। मुफ्त, निजी और शरणार्थियों के लिए बनाया गया।",
      cta: "Declaro से मुफ्त बात करें →",
      holdToSpeak: "बोलने के लिए माइक्रोफोन दबाए रखें",
      recording: "रिकॉर्डिंग हो रही है… भेजने के लिए छोड़ें",
      processing: "प्रक्रिया हो रही है…",
      howItWorks: "Declaro कैसे काम करता है",
      step1Title: "बोलें",
      step1Desc: "बटन दबाए रखें और किसी भी भाषा में अपनी स्थिति बताएं।",
      step2Title: "समझें",
      step2Desc: "Declaro आपकी स्थिति और स्थान के आधार पर आपके कानूनी अधिकारों का विश्लेषण करता है।",
      step3Title: "सुनें",
      step3Desc: "अपनी भाषा में स्पष्ट मार्गदर्शन प्राप्त करें।",
      talkTitle: "Declaro से बात करें",
      talkSubtitle: "अपनी स्थिति बताएं। अपने अधिकार सुनें।",
      private: "निजी और सुरक्षित। आप जो कहते हैं वह संग्रहीत नहीं होता।",
      conversation: "बातचीत",
      clear: "साफ करें",
      placeholder: "आपकी बातचीत यहां दिखाई देगी। किसी भी भाषा में बोलें।",
      topics: ["शरण", "हिरासत अधिकार", "सीमा पार", "घरेलू हिंसा", "आवास", "खाद्य सहायता"],
      chips: ["मैं अपने देश से भाग गया और शरण चाहिए", "आव्रजन ने मुझे रोका, मेरे अधिकार क्या हैं?", "मेरे पास कागज नहीं हैं, क्या मुझे मदद मिल सकती है?"],
    },
  },
  {
    code: "pt",
    name: "Portuguese",
    nativeName: "Português",
    flag: "🇵🇹",
    ui: {
      headline: "Você Tem Direitos.\nNão Importa De Onde Você Vem.",
      subtitle: "Fale em qualquer idioma. Ouça seus direitos legais instantaneamente. Gratuito, privado e feito para refugiados e imigrantes.",
      cta: "Fale com Declaro Gratuitamente →",
      holdToSpeak: "Segure o microfone para falar",
      recording: "Gravando… solte para enviar",
      processing: "Processando…",
      howItWorks: "Como o Declaro Funciona",
      step1Title: "Fale",
      step1Desc: "Segure o botão e descreva sua situação em qualquer idioma.",
      step2Title: "Entenda",
      step2Desc: "O Declaro analisa seus direitos legais com base na sua situação e localização.",
      step3Title: "Ouça",
      step3Desc: "Receba orientação clara no seu idioma.",
      talkTitle: "Fale com Declaro",
      talkSubtitle: "Descreva sua situação. Ouça seus direitos.",
      private: "Privado e seguro. Nada do que você diz é armazenado.",
      conversation: "Conversa",
      clear: "Limpar",
      placeholder: "Sua conversa aparecerá aqui. Fale em qualquer idioma.",
      topics: ["Asilo", "Direitos de Detenção", "Travessia de Fronteira", "Violência Doméstica", "Habitação", "Ajuda Alimentar"],
      chips: ["Fugi do meu país e preciso de asilo", "Imigração me parou, quais são meus direitos?", "Não tenho documentos, posso receber ajuda?"],
    },
  },
  {
    code: "fa",
    name: "Dari/Persian",
    nativeName: "دری / فارسی",
    flag: "🇦🇫",
    ui: {
      headline: "شما حقوق دارید.\nفرقی نمی‌کند از کجا آمده‌اید.",
      subtitle: "به هر زبانی صحبت کنید. حقوق قانونی خود را فوری بشنوید. رایگان، خصوصی و ساخته شده برای پناهندگان و مهاجران.",
      cta: "با Declaro رایگان صحبت کنید ←",
      holdToSpeak: "میکروفون را نگه دارید تا صحبت کنید",
      recording: "در حال ضبط… برای ارسال رها کنید",
      processing: "در حال پردازش…",
      howItWorks: "Declaro چگونه کار می‌کند",
      step1Title: "صحبت کنید",
      step1Desc: "دکمه را نگه دارید و وضعیت خود را به هر زبانی توضیح دهید.",
      step2Title: "بفهمید",
      step2Desc: "Declaro حقوق قانونی شما را بر اساس وضعیت و موقعیت شما تحلیل می‌کند.",
      step3Title: "بشنوید",
      step3Desc: "راهنمایی واضح به زبان خودتان دریافت کنید.",
      talkTitle: "با Declaro صحبت کنید",
      talkSubtitle: "وضعیت خود را بگویید. حقوق خود را بشنوید.",
      private: "خصوصی و امن. هیچ چیزی که می‌گویید ذخیره نمی‌شود.",
      conversation: "مکالمه",
      clear: "پاک کردن",
      placeholder: "مکالمه شما اینجا ظاهر می‌شود. به هر زبانی صحبت کنید.",
      topics: ["پناهندگی", "حقوق بازداشت", "عبور از مرز", "خشونت خانگی", "مسکن", "کمک غذایی"],
      chips: ["از کشورم فرار کردم و به پناهندگی نیاز دارم", "مهاجرت من را متوقف کرد، حقوق من چیست؟", "مدرک ندارم، آیا می‌توانم کمک بگیرم؟"],
    },
  },
  {
    code: "ti",
    name: "Tigrinya",
    nativeName: "ትግርኛ",
    flag: "🇪🇷",
    ui: {
      headline: "መሰላት ኣለካ።\nካበይ ከም ዝመጻእካ ብዘየገድስ።",
      subtitle: "ብዝኾነ ቋንቋ ተዛረብ። ሕጋዊ መሰላትካ ብቕጽበት ስማዕ። ብነጻ፣ ብምስጢር፣ ንሓተቲ ዑቕባን ስደተኛታትን።",
      cta: "ምስ Declaro ብነጻ ተዛረብ →",
      holdToSpeak: "ንምዝርራብ ማይክሮፎን ጭብጥ",
      recording: "እናተቐረጸ ኣሎ… ናብ ምልኣኽ ሃቦ",
      processing: "እናተሰርሐ ኣሎ…",
      howItWorks: "Declaro ከመይ ይሰርሕ",
      step1Title: "ተዛረብ",
      step1Desc: "ቁልፊ ጭብጦ ኩነታትካ ብዝኾነ ቋንቋ ግለጽ።",
      step2Title: "ተረዳእ",
      step2Desc: "Declaro ሕጋዊ መሰላትካ ብመሰረት ኩነታትካን ቦታኻን ይምርምር።",
      step3Title: "ስማዕ",
      step3Desc: "ብቋንቋኻ ንጹር መምርሒ ረክብ።",
      talkTitle: "ምስ Declaro ተዛረብ",
      talkSubtitle: "ኩነታትካ ግለጽ። መሰላትካ ስማዕ።",
      private: "ብምስጢርን ብውሕስነትን። ዝብሎ ዘለኻ ዝኾነ ነገር ኣይዕቀብን።",
      conversation: "ዘተ",
      clear: "ጽሬ",
      placeholder: "ዘተኻ ኣብዚ ይርአ። ብዝኾነ ቋንቋ ተዛረብ።",
      topics: ["ዑቕባ", "መሰላት ማእሰርቲ", "ሰጋር ዶብ", "ናይ ቤት ዓመጽ", "መንበሪ", "ሓገዝ መግቢ"],
      chips: ["ካብ ሃገረይ ሃዲመ ዑቕባ የድልየኒ", " immigration ኣቋሪጸኒ፣ መሰላተይ ምንታይ እዩ?", "ወረቐት የብለይን፣ ሓገዝ ክረክብ ይኽእልዶ?"],
    },
  },
];

const STORAGE_KEY = "declaro_language";

type Props = {
  onSelect: (lang: AppLanguage) => void;
};

export default function LanguageSelector({ onSelect }: Props) {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const found = LANGUAGES.find((l) => l.code === saved);
      if (found) { onSelect(found); return; }
    }
    setVisible(true);
  }, [onSelect]);

  const filtered = LANGUAGES.filter((l) =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.nativeName.toLowerCase().includes(search.toLowerCase())
  );

  function select(lang: AppLanguage) {
    localStorage.setItem(STORAGE_KEY, lang.code);
    onSelect(lang);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0a1628]/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-2xl font-extrabold tracking-[0.22em] text-white mb-2">DECLARO</div>
          <div className="text-lg font-semibold text-white/90 mb-1">Choose your language</div>
          <div className="text-sm text-white/60">اختر لغتك • Elige tu idioma • Choisissez votre langue • Chagua lugha yako</div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search language..."
            className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none focus:border-[#f59e0b]/50 focus:ring-2 focus:ring-[#f59e0b]/20"
          />
        </div>

        {/* Language grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 max-h-[60vh] overflow-y-auto pr-1">
          {filtered.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => select(lang)}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/8 px-4 py-3.5 text-left transition hover:border-[#f59e0b]/50 hover:bg-white/15 active:scale-[0.98]"
            >
              <span className="text-2xl">{lang.flag}</span>
              <div>
                <div className="text-sm font-bold text-white">{lang.nativeName}</div>
                <div className="text-xs text-white/50">{lang.name}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 text-center text-xs text-white/30">
          You can change this anytime
        </div>
      </div>
    </div>
  );
}

export function getStoredLanguage(): AppLanguage | null {
  if (typeof window === "undefined") return null;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  return LANGUAGES.find((l) => l.code === saved) ?? null;
}

export function clearStoredLanguage() {
  if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
}