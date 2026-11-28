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
  userLanguage?: string | null;
  conversationHistory?: string;
};

type DocumentResponse =
  | { ok: true; document: string }
  | { ok: false; error: string };

// Map location to official document language
const LOCATION_TO_LANGUAGE: Record<string, string> = {
  "USA": "English",
  "UK": "English",
  "Canada": "English",
  "Australia": "English",
  "Germany": "German",
  "France": "French",
  "Spain": "Spanish",
  "Mexico": "Spanish",
  "Colombia": "Spanish",
  "Venezuela": "Spanish",
  "Turkey": "Turkish",
  "Kenya": "English",
  "Uganda": "English",
  "Jordan": "Arabic",
  "Lebanon": "Arabic",
  "Syria": "Arabic",
  "Iraq": "Arabic",
  "Afghanistan": "Dari",
  "Bangladesh": "Bengali",
  "Ethiopia": "Amharic",
  "Somalia": "Somali",
  "Sudan": "Arabic",
  "Haiti": "French",
  "Brazil": "Portuguese",
  "Portugal": "Portuguese",
  "Italy": "Italian",
  "Poland": "Polish",
  "Romania": "Romanian",
  "Netherlands": "Dutch",
  "Greece": "Greek",
  "Israel": "Hebrew",
  "India": "English",
  "Pakistan": "Urdu",
  "Sri Lanka": "Sinhala",
  "Nepal": "Nepali",
  "Myanmar": "Burmese",
  "Cambodia": "Khmer",
  "Vietnam": "Vietnamese",
  "Thailand": "Thai",
  "Indonesia": "Indonesian",
  "Malaysia": "Malay",
  "Philippines": "Filipino",
  "China": "Chinese",
  "Japan": "Japanese",
  "Korea": "Korean",
};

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
    const userLanguage = typeof body.userLanguage === "string" ? body.userLanguage.trim() : "";
    const conversationHistory = typeof body.conversationHistory === "string" ? body.conversationHistory.trim() : "";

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

    // Determine document language — use official language of location
    // Fall back to user's spoken language if location unknown
    const documentLanguage = location
      ? (LOCATION_TO_LANGUAGE[location] || userLanguage || "English")
      : (userLanguage || "English");

    // Only add translation note if user speaks a different language than the document
    const needsTranslationNote = userLanguage &&
      documentLanguage !== userLanguage &&
      userLanguage !== "English";

    const languageInstruction = `IMPORTANT: Write this entire document in ${documentLanguage}. This is the official language of ${location || "the location"} and is required for legal use there.${needsTranslationNote ? ` After the document, add a section titled "--- TRANSLATION (${userLanguage}) ---" and provide a full translation of the document in ${userLanguage} so the user can understand it.` : ""}`;

    const contextInstruction = conversationHistory
      ? `CONTEXT FROM CONVERSATION — use this to make the document specific and accurate:\n${conversationHistory}\n\nThe document must directly address the specific issues raised in this conversation. Do not write a generic document — reference the actual problem described.`
      : `Situation: ${situation}`;

    const prompt = (() => {
      switch (documentType) {
        case "landlord_letter":
          return `${languageInstruction}

Write a formal cease and desist letter from a tenant to their landlord about illegal eviction or habitability issues.

Tenant name: ${nameToken}
Tenant address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}

${contextInstruction}

Format:
- Start with the date and tenant address at the top
- Address it "To: My Landlord / Property Manager"
- Opening paragraph stating the specific problem clearly (reference exact issues from the conversation)
- Middle paragraph stating the tenant's legal rights under local law
- Closing paragraph demanding the landlord fix the issue within 10 days
- End with "Sincerely," and the tenant name
- Add the disclaimer at the bottom`;

        case "benefits_appeal":
          return `${languageInstruction}

Write a formal benefits appeal letter for someone whose government benefits were denied.

Applicant name: ${nameToken}
Applicant address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}

${contextInstruction}

Format:
- Start with date and applicant address at top
- Address it "To: The Appeals Office"
- Opening paragraph stating the denial and requesting reconsideration
- Middle paragraph explaining eligibility based on the specific situation described
- Closing paragraph requesting a fair hearing
- End with "Respectfully," and the applicant name
- Add the disclaimer at the bottom`;

        case "small_claims":
          return `${languageInstruction}

Write a demand letter suitable for filing in small claims court.

Sender name: ${nameToken}
Sender address: ${addressToken}
Date: ${today}
Location: ${location || "not provided"}

${contextInstruction}

Format:
- Start with date and sender address at top
- Address it "To: [RECIPIENT NAME AND ADDRESS]"
- Opening paragraph describing specifically what happened and what is owed
- Middle paragraph stating this is a formal demand for payment or remedy within 14 days
- Closing paragraph stating that failure to respond will result in filing in small claims court
- End with "Sincerely," and sender name
- Add the disclaimer at the bottom`;

        case "rights_card":
          return `${languageInstruction}

Write a concise Know Your Rights card for someone who may be stopped by immigration authorities.

Person's name: ${nameToken}
Date: ${today}
Location: ${location || "not provided"}

${contextInstruction}

This is NOT a letter. Format it as a rights card someone can screenshot and keep on their phone.

Use this structure:
KNOW YOUR RIGHTS — If Stopped by Immigration Authorities
Prepared for: ${nameToken}  |  Date: ${today}

YOUR RIGHTS (regardless of immigration status):
List 5 key rights in plain simple sentences, numbered 1-5. Make them specific to ${location || "this location"}.

WHAT TO SAY:
Provide 2-3 exact phrases they can say out loud.

WHAT NOT TO DO:
List 3 things to avoid, numbered.

EMERGENCY CONTACTS:
List relevant hotlines for ${location || "their location"}.

Add the disclaimer at the bottom in small plain text.`;
      }
    })();

    const anthropic = new Anthropic({ apiKey });
    const msg = await anthropic.messages.create({
      model: "claude-haiku-5-5",
      // Haiku 5.5 thinks by default and thinking counts toward max_tokens:
      // at 1500 the rights card was cut off after item 3 of 5.
      max_tokens: 8000,
      output_config: { effort: "low" },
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

    if (msg.stop_reason === "refusal" || !out) {
      return NextResponse.json<DocumentResponse>(
        { ok: false, error: "Document generation returned no content. Please try again." },
        { status: 502 },
      );
    }
    if (msg.stop_reason === "max_tokens") {
      console.warn("[api/document] document hit max_tokens and may be truncated");
    }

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