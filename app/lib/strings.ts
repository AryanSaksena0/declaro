/**
 * Every piece of interface text, in English. Other languages are translated
 * on our own server (/api/ui-strings) and cached; the browser never calls a
 * third-party translation service.
 */
export const EN_STRINGS = {
  tagline: "Free legal information for anyone in the United States, in your language.",
  setupLanguageTitle: "Which language do you speak?",
  setupStateTitle: "Which state are you in?",
  setupStateHint: "Laws are different in every state. This helps Declaro give you the right answer.",
  stateUnknown: "I'm not sure",
  search: "Search",
  continue: "Continue",
  back: "Back",
  step: "Step {n} of 2",
  noAccount: "No account. Nothing you say is saved.",

  emptyTitle: "What's going on?",
  emptyBody: "Tell Declaro what happened, in your own words. You'll hear the answer out loud.",
  examplesLabel: "Or start with one of these",
  example1: "Immigration agents stopped me. What are my rights?",
  example2: "My landlord says I have to leave. What can I do?",
  example3: "My boss didn't pay me for all my hours.",
  example4: "I don't feel safe at home.",
  example5: "My food stamps or Medicaid were cut off.",

  micIdle: "Hold to talk, or tap once",
  micListening: "Listening… let go or tap to send",
  micThinking: "Working on your answer…",
  typeInstead: "Type instead",
  useVoice: "Use voice",
  typePlaceholder: "Type your question…",
  send: "Send",

  you: "You",
  declaro: "Declaro",
  listen: "Listen",
  stop: "Stop",
  readAloud: "Read answers out loud",
  verifyLocally: "Rules can be different where you live. Check with legal aid.",
  seeLawyer: "This is complicated. Talk to a lawyer or legal aid soon.",
  wellEstablished: "This is a well-established right.",
  getHelp: "Where to get help",
  callNow: "Call",
  visit: "Visit",
  inDanger: "If you are in danger right now, call 911.",

  makeDocument: "Make a document",
  docRightsCard: "Know-your-rights card",
  docLandlordLetter: "Letter to your landlord",
  docBenefitsAppeal: "Benefits appeal letter",
  docSmallClaims: "Demand letter",
  docIntro: "Declaro will draft this from your conversation. Your name and address are added on this device and are never sent anywhere.",
  yourName: "Your name (optional)",
  yourAddress: "Your address (optional)",
  generate: "Write it",
  generating: "Writing…",
  copy: "Copy",
  copied: "Copied",
  print: "Print or save as PDF",
  close: "Close",
  docDisclaimer: "General legal information, not legal advice. Have a lawyer or legal aid review it before you use it.",

  newConversation: "New conversation",
  privacy: "Privacy",
  language: "Language",
  state: "State",
  change: "Change",

  privacyTitle: "How your privacy is protected",
  privacy1: "No account, no name, no email. Declaro doesn't know who you are.",
  privacy2: "Your conversation is kept only on this screen. It is erased when you start over or close the page. Declaro has no database.",
  privacy3: "Your recording is turned into text by OpenAI, which doesn't keep it. Your words then go to Anthropic's AI to write the answer. Neither company trains its AI on them, and their copies are deleted within 30 days.",
  privacy4: "Your name and address on documents are filled in on this device. They never leave it.",
  privacy5: "No cookies, no ads, no tracking across websites. Declaro only keeps simple counts, like how many questions were asked, without knowing who asked.",
  privacyMore: "Read the full details",
  forgetSettings: "Forget my language and state on this device",

  disclaimer: "Declaro gives legal information, not legal advice. It can make mistakes. For your case, talk to a lawyer or legal aid.",

  errorMicUnsupported: "This browser can't use a microphone. You can type instead.",
  errorMicDenied: "Microphone access is blocked. Allow it in your browser settings, or type instead.",
  errorNoSound: "Your microphone isn't picking up any sound. Check that the right microphone is selected and not muted.",
  errorTooShort: "That was too short. Hold the button while you talk, or tap once to start and again to send.",
  errorNoWords: "I couldn't make out any words. Please try again a little closer to the microphone.",
  errorGeneric: "Something went wrong. Please try again.",
  errorBusy: "Too many requests right now. Please wait a moment and try again.",
};

export type UiStrings = typeof EN_STRINGS;
export type UiStringKey = keyof UiStrings;

/** Changes whenever the English text changes, so cached translations refresh. */
export const STRINGS_VERSION = (() => {
  const text = JSON.stringify(EN_STRINGS);
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
})();
