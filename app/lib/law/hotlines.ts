export type HelpResource = {
  /** Key for the translated label (help_<id> in the interface strings). */
  id: string;
  /** Values for placeholders in the translated label, e.g. { state: "NJ" }. */
  vars?: Record<string, string>;
  /** English label, used if no translation exists. */
  label: string;
  phone?: string;
  sms?: { number: string; keyword?: string };
  url?: string;
};

/**
 * National US resources. Numbers checked against the organizations' own pages
 * in November 2026 (see docs/LEGAL_DATA.md).
 */
export const HOTLINES = {
  emergency: { id: "emergency", label: "Emergency (police, fire, ambulance)", phone: "911" },
  dv: { id: "dv", label: "National Domestic Violence Hotline", phone: "1-800-799-7233", sms: { number: "88788", keyword: "START" }, url: "https://www.thehotline.org" },
  crisis: { id: "crisis", label: "988 Suicide & Crisis Lifeline", phone: "988", sms: { number: "988" } },
  trafficking: { id: "trafficking", label: "National Human Trafficking Hotline", phone: "1-888-373-7888", sms: { number: "233733" } },
  sexualAssault: { id: "sexualAssault", label: "RAINN Sexual Assault Hotline", phone: "1-800-656-4673" },
  childAbuse: { id: "childAbuse", label: "Childhelp Child Abuse Hotline", phone: "1-800-422-4453" },
  elder: { id: "elder", label: "Eldercare Locator", phone: "1-800-677-1116" },
  twoOneOne: { id: "twoOneOne", label: "211: food, shelter, bills, local help", phone: "211", url: "https://www.211.org" },
  immigrationCourt: { id: "immigrationCourt", label: "Immigration court case status (EOIR)", phone: "1-800-898-7180", url: "https://portal.eoir.justice.gov/InfoSystem/Form?Language=EN" },
  iceLocator: { id: "iceLocator", label: "Find someone detained by ICE", url: "https://locator.ice.gov/odls/" },
  immigrationLegal: { id: "immigrationLegal", label: "Free and low-cost immigration legal help near you", url: "https://www.immigrationadvocates.org/legaldirectory/" },
  proBonoImmigration: { id: "proBonoImmigration", label: "Free immigration lawyers list (U.S. Dept. of Justice)", url: "https://www.justice.gov/eoir/list-pro-bono-legal-service-providers" },
  hudFairHousing: { id: "hudFairHousing", label: "HUD housing discrimination complaints", phone: "1-800-669-9777", url: "https://www.hud.gov/fairhousing/fileacomplaint" },
  dolWages: { id: "dolWages", label: "U.S. Dept. of Labor, unpaid wages", phone: "1-866-487-9243", url: "https://www.dol.gov/agencies/whd/contact/complaints" },
  eeoc: { id: "eeoc", label: "EEOC, job discrimination", phone: "1-800-669-4000", url: "https://www.eeoc.gov/filing-charge-discrimination" },
  cfpb: { id: "cfpb", label: "CFPB, debt collectors and banks", phone: "1-855-411-2372", url: "https://www.consumerfinance.gov/complaint/" },
  lawHelp: { id: "lawHelp", label: "Find free legal aid (LawHelp.org)", url: "https://www.lawhelp.org" },
} satisfies Record<string, HelpResource>;
