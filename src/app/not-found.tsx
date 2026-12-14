import Link from "next/link";
import { ArrowLeft, ArrowRight, Github } from "lucide-react";
import { BackToWallLink } from "@/components/room/BackToWallLink";
import { BlueMoonWeed } from "@/components/room/BlueMoonWeed";
import { PROFILE } from "@/data/portfolio";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg)] text-[var(--ink)]">
      <header className="fixed top-0 right-0 left-0 z-30 border-b border-[var(--c-border)] bg-[var(--surface)]/92 backdrop-blur-md">
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <BackToWallLink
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
            <span className="hidden font-mono-code text-xs text-[var(--fr-gold)] sm:inline-block">
              404
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <BackToWallLink
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:border-[var(--fr-accent)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--fr-accent)]" aria-hidden="true" />
              <span>Listening room</span>
            </BackToWallLink>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 text-[13.5px] font-medium text-[var(--bg)] hover:opacity-90"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="pt-28 pb-20">
        <div className="wrap">
          <div className="card mx-auto max-w-2xl space-y-6 p-6 sm:p-10">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--c-border)] pb-4">
              <div className="flex items-center gap-2.5">
                <BlueMoonWeed className="h-6 w-6" idPrefix="nf-bmw" />
                <span className="font-mono-code text-xs text-[var(--muted)]">
                  HTTP 404 // route_not_found
                </span>
              </div>
              <span className="rounded-full border border-[var(--c-border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono-code text-[11px] text-[var(--fr-gold)]">
                Blank Groove
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-normal leading-[1.1] text-[var(--ink)] sm:text-4xl">
                Needle skipped.
              </h1>
              <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                No pressing, liner note, or sandbox lives at this route. Pick up
                back at the listening wall or jump straight to one of the active
                systems below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--c-border)] pt-4">
              <BackToWallLink
                className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--ink)] px-4 text-sm font-medium text-[var(--bg)] hover:opacity-90"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Listening Room</span>
              </BackToWallLink>
              <Link
                href="/sandboxes/rag"
                className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--fr-accent)] hover:border-[var(--fr-accent)]"
              >
                <span>RAG Sandbox</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/sandboxes/docextract"
                className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--fr-gold)] hover:border-[var(--fr-gold)]"
              >
                <span>DocExtract Sandbox</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-[var(--c-border)] pt-4 font-mono-code text-xs text-[var(--muted)]">
              <span>Liner notes:</span>
              <Link
                href="/projects/helpdesk-agent"
                className="text-[var(--ink)] transition-colors hover:text-[var(--fr-accent)]"
              >
                /projects/helpdesk-agent
              </Link>
              <Link
                href="/projects/docextract"
                className="text-[var(--ink)] transition-colors hover:text-[var(--fr-gold)]"
              >
                /projects/docextract
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--c-border)] bg-[var(--surface)] py-10">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--muted)]">
          <span>{PROFILE.handle} · AI/ML Engineer</span>
          <span>404 · Route Recovery</span>
        </div>
      </footer>
    </div>
  );
}
