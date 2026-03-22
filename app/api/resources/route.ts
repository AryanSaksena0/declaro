import { NextResponse } from "next/server";

export const runtime = "nodejs";

type EmergencyType =
  | "domestic_violence"
  | "food_crisis"
  | "housing_crisis"
  | "immigration_detention"
  | "general_danger";

type ResourcesRequest = {
  emergencyType?: EmergencyType | null;
  location?: string | null;
};

type Resource = { label: string; phone: string };

type ResourcesResponse =
  | { ok: true; resources: Resource[] }
  | { ok: false; error: string };

function normalizeState(location: string | null | undefined): string | null {
  if (!location) return null;
  const t = location.toLowerCase();
  const map: Array<[string, string[]]> = [
    ["New Jersey", ["new jersey", "nj"]],
    ["New York", ["new york", "ny"]],
    ["California", ["california", "ca", "bay area"]],
  ];

  for (const [state, needles] of map) {
    if (needles.some((n) => t.includes(n))) return state;
  }
  return null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ResourcesRequest;
    const emergencyType = body.emergencyType ?? "general_danger";
    const state = normalizeState(body.location);

    const resources: Resource[] = [];

    const add = (label: string, phone: string) => {
      resources.push({ label, phone });
    };

    // National resources (curated)
    if (emergencyType === "domestic_violence") {
      add("National DV Hotline", "1-800-799-7233");
    }
    if (emergencyType === "food_crisis") {
      add("Feeding America", "1-800-771-2303");
      add("Dial 211 (food help)", "211");
    }
    if (emergencyType === "housing_crisis") {
      add("Dial 211 (housing help)", "211");
      add("HUD Hotline", "1-800-569-4287");
    }
    if (emergencyType === "immigration_detention") {
      add("RAICES", "1-210-222-0734");
      add("ACLU immigrants rights", "1-800-270-9630");
    }

    // Always include these for escalation
    add("Emergency services", "911");
    add("Dial 211", "211");

    // State-specific additions
    if (state === "New Jersey") {
      add("Legal Services of NJ", "1-888-576-5529");
      add("NJ DV Hotline", "1-800-572-7233");
    }
    if (state === "New York") {
      add("Legal Aid Society", "212-577-3300");
      add("NY DV Hotline", "1-800-942-6906");
    }
    if (state === "California") {
      add("Bay Area Legal Aid", "415-982-1300");
      add("CA DV Hotline", "1-800-524-4765");
    }

    // De-duplicate by phone number
    const dedup = new Map<string, Resource>();
    for (const r of resources) dedup.set(r.phone, r);

    return NextResponse.json<ResourcesResponse>({
      ok: true,
      resources: Array.from(dedup.values()).slice(0, 10),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<ResourcesResponse>(
      { ok: false, error: `Failed to load resources: ${message}` },
      { status: 500 },
    );
  }
}

