import { HOTLINES, type HelpResource } from "./hotlines";
import { STATE_PROFILES } from "./states";

type Maybe<T> = T | null | undefined;

export type StateProfile = {
  code: string;
  name: string;
  lastVerified?: string;
  verifiedFields?: string[];
  courts?: { selfHelpUrl?: Maybe<string>; smallClaimsLimit?: Maybe<number>; smallClaimsNotes?: Maybe<string> };
  legalHelp?: { statewideLegalAidUrl?: Maybe<string>; statewideLegalAidPhone?: Maybe<string>; barReferralUrl?: Maybe<string> };
  tenant?: {
    nonpaymentNotice?: Maybe<string>;
    nonpaymentNoticeDays?: Maybe<number>;
    selfHelpEvictionIllegal?: Maybe<boolean>;
    selfHelpEvictionNotes?: Maybe<string>;
    securityDepositMax?: Maybe<string>;
    securityDepositReturnDays?: Maybe<number>;
    repairRemedies?: Maybe<string>;
    rentRegulation?: Maybe<string>;
    rightToCounselEviction?: Maybe<string[]>;
  };
  protectiveOrders?: { name?: Maybe<string>; whereToFile?: Maybe<string>; filingFee?: Maybe<string>; dvCoalitionUrl?: Maybe<string> };
  work?: {
    minimumWage?: Maybe<string>;
    localMinimumWages?: Maybe<string>;
    wageClaimAgency?: Maybe<string>;
    wageClaimUrl?: Maybe<string>;
    workersRegardlessOfStatus?: Maybe<string>;
  };
  immigration?: {
    stateIceCooperation?: Maybe<string>;
    driversLicenseRegardlessOfStatus?: Maybe<boolean>;
    driversLicenseNotes?: Maybe<string>;
    inStateTuitionUndocumented?: Maybe<string>;
    stateFundedHealthCoverageImmigrants?: Maybe<string>;
  };
  benefits?: {
    snapProgramName?: Maybe<string>;
    medicaidProgramName?: Maybe<string>;
    applyUrl?: Maybe<string>;
    fairHearingDeadline?: Maybe<string>;
  };
  localNotes?: { place: string; note: string; source?: string }[];
  notes?: Maybe<string>;
};

export type Topic =
  | "immigration"
  | "housing"
  | "work"
  | "family_safety"
  | "benefits"
  | "money"
  | "criminal"
  | "health"
  | "school"
  | "other";

export type EmergencyType = "violence" | "immigration_detention" | "self_harm" | "trafficking" | "homeless_tonight" | "none";

export function getStateProfile(code: Maybe<string>): StateProfile | null {
  if (!code) return null;
  return STATE_PROFILES[code.toUpperCase()] ?? null;
}

const yesNo = (v: Maybe<boolean>) => (v === true ? "yes" : v === false ? "no" : null);

/** Compact plain-text reference for the model. Only facts we actually have. */
export function stateContext(p: StateProfile): string {
  const lines: string[] = [];
  const add = (label: string, value: Maybe<string | number>) => {
    if (value !== null && value !== undefined && String(value).trim() !== "") lines.push(`- ${label}: ${value}`);
  };

  lines.push(`STATE REFERENCE: ${p.name} (${p.code}). Compiled ${p.lastVerified ?? "2026"} from official and legal-aid sources; may be out of date.`);
  add("Court self-help website", p.courts?.selfHelpUrl);
  add("Small claims limit (USD)", p.courts?.smallClaimsLimit);
  add("Small claims notes", p.courts?.smallClaimsNotes);
  add("Statewide legal aid", [p.legalHelp?.statewideLegalAidUrl, p.legalHelp?.statewideLegalAidPhone].filter(Boolean).join(", "));
  add("Lawyer referral", p.legalHelp?.barReferralUrl);
  add("Eviction notice for unpaid rent", p.tenant?.nonpaymentNotice);
  add("Lockouts/utility shutoffs by landlord illegal", yesNo(p.tenant?.selfHelpEvictionIllegal));
  add("Lockout notes", p.tenant?.selfHelpEvictionNotes);
  add("Security deposit limit", p.tenant?.securityDepositMax);
  add("Days for landlord to return deposit", p.tenant?.securityDepositReturnDays);
  add("Repairs", p.tenant?.repairRemedies);
  add("Rent rules", p.tenant?.rentRegulation);
  if (p.tenant?.rightToCounselEviction?.length) add("Free lawyer in eviction cases in", p.tenant.rightToCounselEviction.join(", "));
  add("Protective order name", p.protectiveOrders?.name);
  add("Where to ask for a protective order", p.protectiveOrders?.whereToFile);
  add("Protective order cost", p.protectiveOrders?.filingFee);
  add("Minimum wage", p.work?.minimumWage);
  add("Local minimum wages", p.work?.localMinimumWages);
  add("Unpaid wage claims", [p.work?.wageClaimAgency, p.work?.wageClaimUrl].filter(Boolean).join(", "));
  add("Wage claims regardless of status", p.work?.workersRegardlessOfStatus);
  add("State and local police cooperation with ICE", p.immigration?.stateIceCooperation);
  add("Driver's license regardless of immigration status", yesNo(p.immigration?.driversLicenseRegardlessOfStatus));
  add("Driver's license notes", p.immigration?.driversLicenseNotes);
  add("In-state college tuition for undocumented students", p.immigration?.inStateTuitionUndocumented);
  add("State-funded health coverage regardless of status", p.immigration?.stateFundedHealthCoverageImmigrants);
  add("SNAP is called", p.benefits?.snapProgramName);
  add("Medicaid is called", p.benefits?.medicaidProgramName);
  add("Apply for benefits", p.benefits?.applyUrl);
  add("Deadline to appeal a benefits denial", p.benefits?.fairHearingDeadline);
  for (const n of p.localNotes ?? []) lines.push(`- Local rule, ${n.place}: ${n.note}`);
  return lines.join("\n");
}

const push = (list: HelpResource[], r: Maybe<HelpResource>) => {
  if (!r) return;
  if (list.some((x) => (x.phone && x.phone === r.phone) || (x.url && x.url === r.url))) return;
  list.push(r);
};

/** The "Where to get help" list under an answer: real numbers, never model-generated. */
export function helpResources(p: StateProfile | null, topic: Topic, emergency: EmergencyType): HelpResource[] {
  const out: HelpResource[] = [];
  const vars = p ? { state: p.code } : undefined;
  const legalAid: HelpResource | null =
    p && (p.legalHelp?.statewideLegalAidUrl || p.legalHelp?.statewideLegalAidPhone)
      ? { id: "stateLegalAid", vars, label: `Free legal aid in ${p.name}`, url: p.legalHelp?.statewideLegalAidUrl ?? undefined, phone: p.legalHelp?.statewideLegalAidPhone ?? undefined }
      : HOTLINES.lawHelp;
  const courtHelp: HelpResource | null = p?.courts?.selfHelpUrl ? { id: "stateCourts", vars, label: `${p.name} court self-help`, url: p.courts.selfHelpUrl } : null;

  if (emergency === "violence") { push(out, HOTLINES.emergency); push(out, HOTLINES.dv); }
  if (emergency === "self_harm") { push(out, HOTLINES.crisis); push(out, HOTLINES.emergency); }
  if (emergency === "trafficking") { push(out, HOTLINES.trafficking); push(out, HOTLINES.emergency); }
  if (emergency === "immigration_detention") { push(out, HOTLINES.iceLocator); push(out, HOTLINES.immigrationLegal); }
  if (emergency === "homeless_tonight") { push(out, HOTLINES.twoOneOne); }

  switch (topic) {
    case "immigration":
      push(out, HOTLINES.immigrationLegal);
      push(out, HOTLINES.proBonoImmigration);
      push(out, HOTLINES.immigrationCourt);
      break;
    case "housing":
      push(out, legalAid);
      push(out, courtHelp);
      push(out, HOTLINES.hudFairHousing);
      break;
    case "work":
      if (p?.work?.wageClaimAgency && p.work.wageClaimUrl) push(out, { id: "stateWages", vars, label: p.work.wageClaimAgency, url: p.work.wageClaimUrl });
      push(out, HOTLINES.dolWages);
      push(out, HOTLINES.eeoc);
      break;
    case "family_safety":
      push(out, HOTLINES.dv);
      if (p?.protectiveOrders?.dvCoalitionUrl) push(out, { id: "stateDv", vars, label: `${p.name} domestic violence programs`, url: p.protectiveOrders.dvCoalitionUrl });
      push(out, courtHelp);
      break;
    case "benefits":
      if (p?.benefits?.applyUrl) push(out, { id: "stateBenefits", vars, label: `${p.name} benefits`, url: p.benefits.applyUrl });
      push(out, legalAid);
      push(out, HOTLINES.twoOneOne);
      break;
    case "money":
      push(out, HOTLINES.cfpb);
      push(out, courtHelp);
      break;
    case "health":
    case "school":
      push(out, HOTLINES.twoOneOne);
      break;
    default:
      break;
  }
  push(out, legalAid);
  return out.slice(0, 5);
}
