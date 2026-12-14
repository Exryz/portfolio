import type { Metadata } from "next";
import { Fraunces, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { GlobalNowPlayingDock } from "@/components/room/GlobalNowPlayingDock";
import { RoomAudioProvider } from "@/components/room/RoomAudioProvider";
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
  title: `${SITE_NAME} — Listening Room & AI/ML Portfolio`,
  description:
    "AI/ML engineering portfolio for Exeryze featuring grounded RAG + MCP agents (helpdesk-agent) and verified Document AI pipelines (docextract).",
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

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('exeryze-theme');var t=(s==='day'||s==='night')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'night':'day');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','day');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${instrumentSans.variable} ${jetbrainsMono.variable}`}
      data-radius="soft"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased selection:bg-[var(--fr-accent-soft)] selection:text-[var(--ink)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[var(--fr-surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--fr-text)] focus:ring-2 focus:ring-[var(--room-focus)]"
        >
          Skip to main content
        </a>
        <RoomAudioProvider>
          {children}
          <GlobalNowPlayingDock />
        </RoomAudioProvider>
      </body>
    </html>
  );
}
