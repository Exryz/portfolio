import type { Metadata } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} — AI/ML Engineer Portfolio`,
  description:
    "Interactive AI/ML engineering portfolio for Exeryze showcasing grounded RAG + MCP agents (helpdesk-agent) and verified Document AI pipelines (docextract).",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — AI/ML Engineer Portfolio`,
    description:
      "Grounded RAG + stdio MCP support automation (helpdesk-agent) and deterministic Document AI validation pipelines (docextract).",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — AI/ML Engineer Portfolio`,
    description:
      "Interactive RAG + MCP and Document AI sandboxes backed by verified evaluation ledgers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${fraunces.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
      data-mode="dark"
      data-ground="painting"
      data-radius="soft"
    >
      <body className="min-h-screen bg-[#090a0d] text-[#f3f1ea] antialiased selection:bg-[#7ab8d6]/25 selection:text-[#f3f1ea]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#f3f1ea] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#090a0d]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
