import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";

type DocumentType =
  | "landlord_letter"
  | "benefits_appeal"
  | "small_claims"
  | "rights_card";

type DocumentRequest = {
  documentType?: DocumentType | null;
  situation?: string;
  location?: string | null;
  userName?: string;
  address?: string;
};

type DocumentResponse =
  | { ok: true; document: string }
  | { ok: false; error: string };

const SYSTEM_PROMPT = `You are a legal document writing assistant for people who cannot afford lawyers. Generate a single document in plain text with no markdown and no bullet points. Use clear professional formatting with short paragraphs. Include a plain legal disclaimer at the bottom: "This is general legal information, not legal advice. Review with a licensed attorney before use."`;

function sanitize(input: string) {
  return input.replace(/\r\n/g, "\n").trim();
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json<DocumentResponse>(
        { ok: false, error: "Server is missing ANTHROPIC_API_KEY." },
        { status: 500 },
      );
    }

    const body = (await req.json()) as DocumentRequest;
    const documentType = body.documentType ?? null;
    const situation = typeof body.situation === "string" ? body.situation.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const userName = typeof body.userName === "string" ? body.userName.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";

    if (!documentType) {
      return NextResponse.json<DocumentResponse>(
        { ok: false, error: "Missing 'documentType'." },
        { status: 400 },
      );
    }
    if (!situation) {
      return NextResponse.json<DocumentResponse>(
        { ok: false, error: "Missing 'situation'." },
        { status: 400 },
      );
    }

    const today = new Date().toLocaleDateString();
    const nameToken = userName || "[YOUR NAME]";
    const addressToken = address || "[YOUR ADDRESS]";

    const prompt = (() => {
      switch (documentType) {
        case "landlord_letter":
          return `Write a formal cease and desist letter from a tenant to their landlord about illegal eviction or habitability issues.

Tenant name: ${nameToken}
Tenant address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}
Situation: ${situation}

Format:
- Start with the date and tenant address at the top
- Address it "To: My Landlord / Property Manager"
- Opening paragraph stating the problem clearly
- Middle paragraph stating the tenant's legal rights
- Closing paragraph demanding the landlord stop the illegal action and fix the issue within 10 days
- End with "Sincerely," and the tenant name
- Add the disclaimer at the bottom`;

        case "benefits_appeal":
          return `Write a formal benefits appeal letter for someone whose government benefits were denied.

Applicant name: ${nameToken}
Applicant address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}
Situation: ${situation}

Format:
- Start with date and applicant address at top
- Address it "To: The Appeals Office"
- Opening paragraph stating the denial and requesting reconsideration
- Middle paragraph explaining why they believe they are eligible
- Closing paragraph requesting a fair hearing and listing contact info as ${nameToken} at ${addressToken}
- End with "Respectfully," and the applicant name
- Add the disclaimer at the bottom`;

        case "small_claims":
          return `Write a demand letter suitable for filing in small claims court.

Sender name: ${nameToken}
Sender address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}
Situation: ${situation}

Format:
- Start with date and sender address at top
- Address it "To: [RECIPIENT NAME AND ADDRESS]"
- Opening paragraph describing what happened and what is owed
- Middle paragraph stating this is a formal demand for payment or remedy within 14 days
- Closing paragraph stating that failure to respond will result in filing in small claims court
- End with "Sincerely," and sender name
- Add the disclaimer at the bottom`;

        case "rights_card":
          return `Write a concise Know Your Rights card for someone who may be stopped by immigration authorities (ICE).

Person's name: ${nameToken}
Date: ${today}
Location: ${location || "United States"}
Situation: ${situation}

This is NOT a letter. Format it as a rights card someone can screenshot and keep on their phone.

Use this structure:
KNOW YOUR RIGHTS — If Stopped by Immigration Authorities
Prepared for: ${nameToken}  |  Date: ${today}

YOUR RIGHTS (regardless of immigration status):
List 5 key rights in plain simple sentences, numbered 1-5.

WHAT TO SAY:
Provide 2-3 exact phrases they can say out loud.

WHAT NOT TO DO:
List 3 things to avoid, numbered.

EMERGENCY CONTACTS:
RAICES: 1-210-222-0734
ACLU Immigrants Rights: 1-212-549-2500
National Immigration Legal Services: 1-800-354-0365
If in ${location || "your state"}, also call 211 for local legal aid.

Add the disclaimer at the bottom in small plain text.`;
      }
    })();

    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: prompt }],
        },
      ],
    });

    const out =
      msg.content
        .map((c) => (c.type === "text" ? c.text : ""))
        .join("")
        .trim() || "";

    return NextResponse.json<DocumentResponse>({
      ok: true,
      document: sanitize(out),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<DocumentResponse>(
      { ok: false, error: `Document generation failed: ${message}` },
      { status: 500 },
    );
  }
} 