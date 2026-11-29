import type { Metadata } from "next";
import { PrivacyContent } from "./PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy · Declaro",
  description: "Exactly what happens to what you say to Declaro, who can see it, and for how long.",
};

/** Shown in the language the person picked in Declaro (English if none). */
export default function PrivacyPage() {
  return <PrivacyContent />;
}
