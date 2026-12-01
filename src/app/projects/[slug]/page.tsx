import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { ArchitectureExplorer } from "@/components/ArchitectureExplorer";
import {
  CASE_STUDIES,
  getCaseStudyBySlug,
  getSiblingCaseStudy,
} from "@/data/case-studies";
import { PROFILE } from "@/data/portfolio";

export function generateStaticParams(): Array<{ slug: string }> {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return {
      title: `Project Not Found — ${PROFILE.handle}`,
    };
  }

  return {
    title: `${study.name} Architecture — ${PROFILE.handle}`,
    description: study.summary,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    notFound();
  }

  const sibling = getSiblingCaseStudy(study.slug);
  const accentTextClass = study.accentColor === "sky" ? "text-[#7ab8d6]" : "text-[#c9a66b]";
  const accentDotClass = study.accentColor === "sky" ? "bg-[#7ab8d6]" : "bg-[#c9a66b]";

  return (
    <div className="min-h-screen bg-[#090a0d] text-[#f3f1ea]">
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
            <span className={`hidden sm:inline-block font-mono-code text-xs truncate ${accentTextClass}`}>
              projects / {study.slug}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href={study.sandboxHref}
              className="btn-press hidden md:inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-[14px] font-medium text-[#9498a1] hover:text-[#f3f1ea] hover:border-white/20"
            >
              <span>Live Sandbox</span>
            </Link>
            <Link
              href="/"
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-[#14161c] px-4 text-[14px] font-medium text-[#f3f1ea] hover:border-[#c9a66b]/60"
            >
              <ArrowLeft className="h-4 w-4 text-[#c9a66b]" aria-hidden="true" />
              <span>Portfolio</span>
            </Link>
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-press inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#f3f1ea] px-4 text-[14px] font-medium text-[#090a0d] hover:bg-white"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{study.name}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="pt-28 pb-20">
        <div className="wrap space-y-12">
          {/* Hero */}
          <section className="max-w-3xl space-y-5" data-enter>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#14161c] px-3.5 py-1 text-xs font-medium text-[#f3f1ea]">
              <span className={`h-1.5 w-1.5 rounded-full ${accentDotClass}`} aria-hidden="true" />
              <span>{study.eyebrow}</span>
            </div>

            <h1 className="font-display text-4xl font-normal leading-[1.08] text-[#f3f1ea] sm:text-5xl">
              {study.headline}
            </h1>

            <p className="text-base leading-relaxed text-[#9498a1]">
              {study.summary}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={study.sandboxHref}
                className="btn-press inline-flex h-11 items-center gap-2 rounded-lg bg-[#f3f1ea] px-5 text-[14px] font-medium text-[#090a0d] hover:bg-white"
              >
                <span>{study.sandboxLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={study.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-press inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#14161c] px-5 text-[14px] font-medium text-[#f3f1ea] hover:border-[#c9a66b]/60"
              >
                <Github className="h-4 w-4 text-[#c9a66b]" aria-hidden="true" />
                <span>View source on GitHub</span>
                <ArrowUpRight className="h-4 w-4 text-[#9498a1]" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* 4-Card KPI Ledger */}
          <section aria-label="Verified headline metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {study.headlineMetrics.map((metric) => (
              <div key={metric.label} className="card min-w-0 p-5">
                <div className="font-mono-code text-xs text-[#9498a1]">{metric.label}</div>
                <div className={`mt-2 font-display text-3xl font-normal tabular-nums ${accentTextClass}`}>
                  {metric.value}
                </div>
                <div className="mt-1.5 font-mono-code text-xs text-[#f3f1ea]/70">
                  {metric.note}
                </div>
              </div>
            ))}
          </section>

          {/* Interactive 5-Stage Pipeline Architecture Explorer */}
          <section className="space-y-4" aria-label="Interactive pipeline architecture">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#f3f1ea]">
                Pipeline Architecture
              </h2>
              <span className="font-mono-code text-xs text-[#9498a1]">
                Select any stage to inspect module contracts &amp; guards
              </span>
            </div>
            <ArchitectureExplorer study={study} />
          </section>

          {/* Verified Benchmark Comparison Table */}
          <section className="card min-w-0 space-y-4" aria-label="Verified benchmark comparison">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="card__title">{study.benchmarkTitle}</h2>
                <p className="mt-1 text-sm text-[#9498a1]">{study.benchmarkSubtitle}</p>
              </div>
              <span className="ui-chip ui-chip--gold">Verified Eval Ledger</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111318]">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] font-mono-code text-xs uppercase tracking-wider text-[#9498a1]">
                    {study.benchmarkColumns.map((col) => (
                      <th key={col} scope="col" className="px-4 py-3 font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {study.benchmarkRows.map((row) => (
                    <tr
                      key={row.label}
                      className={`border-b border-white/[0.06] last:border-b-0 ${
                        row.highlight ? "bg-[#7ab8d6]/[0.07]" : ""
                      }`}
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 font-mono-code text-xs font-medium text-[#f3f1ea] whitespace-nowrap"
                      >
                        {row.label}
                      </th>
                      <td className={`px-4 py-3 font-mono-code text-xs tabular-nums ${accentTextClass}`}>
                        {row.cells[0]}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs tabular-nums text-[#f3f1ea]">
                        {row.cells[1]}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs tabular-nums text-[#5fb894]">
                        {row.cells[2]}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9498a1]">
                        {row.cells[3]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="font-mono-code text-xs text-[#9498a1]">
              Scope: {study.benchmarkScopeNote}
            </p>
          </section>

          {/* Engineering Trade-Offs & Failure Modes */}
          <section className="space-y-4" aria-label="Engineering trade-offs and failure modes">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#f3f1ea]">
                Engineering Trade-Offs &amp; Failure Modes
              </h2>
              <span className="font-mono-code text-xs text-[#9498a1]">
                Measured compromises in production code
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {study.tradeoffs.map((item) => (
                <article key={item.id} className="card min-w-0 space-y-4 p-6">
                  <h3 className="text-base font-medium text-[#f3f1ea] leading-snug">
                    {item.title}
                  </h3>

                  <div className="space-y-3 text-[13px] leading-relaxed">
                    <div>
                      <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#7ab8d6]">
                        Decision
                      </div>
                      <p className="mt-0.5 text-[#f3f1ea]/90">{item.decision}</p>
                    </div>
                    <div>
                      <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#c9a66b]">
                        Trade-Off
                      </div>
                      <p className="mt-0.5 text-[#9498a1]">{item.tradeoff}</p>
                    </div>
                    <div>
                      <div className="font-mono-code text-[11px] uppercase tracking-wider text-[#5fb894]">
                        Mitigation
                      </div>
                      <p className="mt-0.5 text-[#f3f1ea]/85">{item.mitigation}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Stack & Cross-Navigation */}
          <section className="card min-w-0 space-y-6" aria-label="Technology stack and next case study">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="card__title">Implementation Stack</h2>
              <Link
                href={`/projects/${sibling.slug}`}
                className="btn-press inline-flex items-center gap-1.5 text-sm font-medium text-[#c9a66b] hover:text-[#f3f1ea]"
              >
                <span>Next case study: {sibling.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {study.stackGroups.map((group) => (
                <div
                  key={group.category}
                  className="min-w-0 rounded-xl border border-white/10 bg-[#111318] p-4 space-y-2.5"
                >
                  <div className="font-mono-code text-xs text-[#9498a1]">{group.category}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-white/10 bg-[#1b1e25] px-2 py-0.5 font-mono-code text-xs text-[#f3f1ea]/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#060709] py-12">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#9498a1]">
          <span>{PROFILE.handle} · {study.name} Case Study</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/" className="hover:text-[#f3f1ea] transition-colors">
              Portfolio
            </Link>
            <Link href="/sandboxes/rag" className="hover:text-[#f3f1ea] transition-colors">
              RAG Sandbox
            </Link>
            <Link href="/sandboxes/docextract" className="hover:text-[#f3f1ea] transition-colors">
              DocExtract Sandbox
            </Link>
            <Link href={`/projects/${sibling.slug}`} className="hover:text-[#f3f1ea] transition-colors">
              {sibling.name}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
