import Link from "next/link";
import { ArrowLeft, ArrowRight, Github } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#090a0d] text-[#f3f1ea]">
      <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/10 bg-[#090a0d]/95">
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="btn-press flex items-center gap-2.5 text-sm font-medium text-[#f3f1ea]"
            >
              <span className="mark-ring" aria-hidden="true" />
              <span className="font-display text-xl font-medium tracking-tight">
                {PROFILE.handle}
              </span>
            </Link>
            <span className="hidden sm:inline-block text-white/20" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline-block font-mono-code text-xs text-[#c9a66b]">
              404
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#14161c] px-4 text-[14px] font-medium text-[#f3f1ea] hover:border-[#c9a66b]/60"
            >
              <ArrowLeft className="h-4 w-4 text-[#c9a66b]" aria-hidden="true" />
              <span>Portfolio</span>
            </Link>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#f3f1ea] px-4 text-[14px] font-medium text-[#090a0d] hover:bg-white"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="pt-28 pb-20">
        <div className="wrap">
          <div className="mx-auto max-w-3xl panel--sky relative overflow-hidden rounded-[18px] border border-white/15 p-4 sm:p-6 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)]">
            <div className="relative z-10 ui-panel">
              <div className="ui-head flex-wrap justify-between gap-2 h-auto min-h-[42px] py-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="ui-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="font-mono-code text-xs text-[#f3f1ea] truncate">
                    HTTP 404 // route_not_found
                  </span>
                </div>
                <span className="ui-chip ui-chip--gold">Index Miss</span>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <h1 className="font-display text-3xl sm:text-4xl font-normal leading-[1.1] text-[#f3f1ea]">
                    This route isn&apos;t in the index.
                  </h1>
                  <p className="text-sm sm:text-base leading-relaxed text-[#9498a1]">
                    The page you requested does not match an active sandbox, engineering case
                    study, or benchmark ledger. Jump directly to one of the verified destinations
                    below.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/[0.08]">
                  <Link
                    href="/"
                    className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#f3f1ea] px-4 text-sm font-medium text-[#090a0d] hover:bg-white"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Return to Portfolio</span>
                  </Link>
                  <Link
                    href="/sandboxes/rag"
                    className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#111318] px-4 text-sm font-medium text-[#7ab8d6] hover:border-[#7ab8d6]/60"
                  >
                    <span>RAG Sandbox</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/sandboxes/docextract"
                    className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#111318] px-4 text-sm font-medium text-[#c9a66b] hover:border-[#c9a66b]/60"
                  >
                    <span>DocExtract Sandbox</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/[0.08] font-mono-code text-xs text-[#9498a1]">
                  <span>Case studies:</span>
                  <Link
                    href="/projects/helpdesk-agent"
                    className="text-[#f3f1ea] hover:text-[#7ab8d6] transition-colors"
                  >
                    /projects/helpdesk-agent
                  </Link>
                  <Link
                    href="/projects/docextract"
                    className="text-[#f3f1ea] hover:text-[#c9a66b] transition-colors"
                  >
                    /projects/docextract
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#060709] py-10">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#9498a1]">
          <span>{PROFILE.handle} · AI/ML Engineer</span>
          <span>404 · Route Recovery</span>
        </div>
      </footer>
    </div>
  );
}
