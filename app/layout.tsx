import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk, Public_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const display = Schibsted_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const body = Public_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Declaro: free legal help in your language",
  description:
    "Say what happened, in your language, and hear your rights under US and state law. Free, no account, nothing saved.",
  applicationName: "Declaro",
  referrer: "no-referrer",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        {/* Cookieless page-view counts; see /privacy. */}
        <Analytics />
      </body>
    </html>
  );
}
