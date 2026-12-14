import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Github } from "lucide-react";
import { DocExtractSandbox } from "@/components/DocExtractSandbox";
import { BackToWallLink } from "@/components/room/BackToWallLink";
import { SandboxNowPlayingStrip } from "@/components/room/SandboxNowPlayingStrip";
import { PROFILE } from "@/data/portfolio";
import { PRESET_DOCUMENTS, evaluateDocumentPipeline } from "@/lib/docextract-engine";

export const metadata: Metadata = {
  title: "DocExtract Validator Sandbox — Exeryze",
  description:
    "Interactive Document AI sandbox with normalized OCR bounding boxes, exact Decimal validation across 7 financial rules, ISO-7064 IBAN mod-97 checks, and deterministic repair loops.",
};

export default function DocExtractSandboxPage() {
  const defaultPreset = PRESET_DOCUMENTS[0];
  if (!defaultPreset) {
    throw new Error("PRESET_DOCUMENTS must contain at least one invoice preset.");
  }

  const initialResult = evaluateDocumentPipeline(defaultPreset, { applyRepair: false });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="fixed top-0 right-0 left-0 z-30 border-b border-[var(--c-border)] bg-[var(--surface)]/92 backdrop-blur-md">
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <BackToWallLink
              fallbackSlug="docextract"
              className="btn-press flex items-center gap-2.5 text-sm font-medium text-[var(--ink)]"
            >
              <img
                src="/brand/logo.png"
                alt="Exeryze profile mark"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full border border-[var(--c-border)] bg-white object-cover"
              />
              <span className="font-display text-xl font-medium tracking-tight">
                {PROFILE.handle}
              </span>
            </BackToWallLink>
            <span className="hidden text-[var(--muted)] sm:inline-block" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate font-mono-code text-xs text-[var(--fr-gold)] sm:inline-block">
              sandboxes / docextract
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/sandboxes/rag"
              className="btn-press hidden h-9 items-center rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3.5 text-[13.5px] font-medium text-[var(--muted)] hover:border-[var(--fr-accent)] hover:text-[var(--ink)] md:inline-flex"
            >
              RAG Sandbox
            </Link>
            <BackToWallLink
              fallbackSlug="docextract"
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:border-[var(--fr-gold)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--fr-gold)]" aria-hidden="true" />
              <span>Listening room</span>
            </BackToWallLink>
            <a
              href="https://github.com/Exryz/docextract"
              target="_blank"
              rel="noreferrer"
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 text-[13.5px] font-medium text-[var(--bg)] hover:opacity-90"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">docextract</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="pt-24 pb-20">
        <div className="wrap space-y-8">
          <SandboxNowPlayingStrip
            slug="docextract"
            name="docextract"
            catalogNo="EX-02"
          />

          <div className="max-w-3xl" data-enter>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--c-border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--ink)]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--fr-gold)]"
                aria-hidden="true"
              />
              <span>Live Route Handler · POST /api/sandboxes/docextract</span>
            </div>

            <h1 className="font-display text-4xl font-normal leading-[1.08] text-[var(--ink)] sm:text-5xl">
              Deterministic Document AI, bbox grounding, and repair loops.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
              Inspect OCR bounding-box coordinates across synthetic invoices and thermal receipts,
              edit extracted figures live against 7 exact integer-scaled financial rules and
              ISO-7064 IBAN mod-97 checks, and step through deterministic validation repair and
              local CPU reference stage latencies.
            </p>
          </div>

          <div className="sandbox-surface">
            <DocExtractSandbox
              initialResult={initialResult}
              presets={PRESET_DOCUMENTS}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--c-border)] bg-[var(--surface)] py-12">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--muted)]">
          <span>{PROFILE.handle} · Document AI &amp; Financial Validator Sandbox</span>
          <div className="flex flex-wrap items-center gap-5">
            <BackToWallLink
              fallbackSlug="docextract"
              className="transition-colors hover:text-[var(--ink)]"
            >
              Listening Wall
            </BackToWallLink>
            <Link
              href="/sandboxes/rag"
              className="transition-colors hover:text-[var(--ink)]"
            >
              RAG Sandbox
            </Link>
            <Link
              href="/projects/docextract"
              className="transition-colors hover:text-[var(--ink)]"
            >
              Liner Notes
            </Link>
            <a
              href="https://github.com/Exryz/docextract"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[var(--ink)]"
            >
              docextract
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
