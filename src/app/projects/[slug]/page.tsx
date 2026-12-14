import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Disc3, Github } from "lucide-react";
import { ArchitectureExplorer } from "@/components/ArchitectureExplorer";
import { BackToWallLink } from "@/components/room/BackToWallLink";
import { ProjectSleeve } from "@/components/room/ProjectSleeve";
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
    title: `${study.name} Liner Notes — ${PROFILE.handle}`,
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
  const catalogNo = study.slug === "helpdesk-agent" ? "EX-01" : "EX-02";
  const accentTextClass =
    study.accentColor === "sky" ? "text-[var(--fr-accent)]" : "text-[var(--fr-gold)]";
  const accentDotClass =
    study.accentColor === "sky" ? "bg-[var(--fr-accent)]" : "bg-[var(--fr-gold)]";

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Subtle dimmed room atmosphere behind the paper liner notes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-15 blur-md"
        style={{ backgroundImage: "url('/room/room-day.jpg')" }}
      />

      <header className="fixed top-0 right-0 left-0 z-30 border-b border-[var(--c-border)] bg-[var(--surface)]/92 backdrop-blur-md">
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <BackToWallLink
              fallbackSlug={study.slug}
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
            <span
              className={`hidden truncate font-mono-code text-xs sm:inline-block ${accentTextClass}`}
            >
              {catalogNo} · {study.slug}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href={study.sandboxHref}
              className="btn-press hidden h-9 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:border-[var(--fr-accent)] md:inline-flex"
            >
              <Disc3 className="h-3.5 w-3.5 text-[var(--fr-accent)]" aria-hidden="true" />
              <span>Drop the needle</span>
            </Link>
            <BackToWallLink
              fallbackSlug={study.slug}
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-3.5 text-[13.5px] font-medium text-[var(--ink)] hover:border-[var(--fr-gold)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--fr-gold)]" aria-hidden="true" />
              <span>Back to the wall</span>
            </BackToWallLink>
            <a
              href={study.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3.5 text-[13.5px] font-medium text-[var(--bg)] hover:opacity-90"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{study.name}</span>
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10 pt-28 pb-20">
        <div className="wrap space-y-12">
          {/* Liner-Notes Sleeve Header Panel */}
          <section
            className="card bg-[var(--surface)]/95 p-6 sm:p-8"
            data-enter
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <div className="h-32 w-32 shrink-0 overflow-hidden rounded-[4px] shadow-md ring-1 ring-[var(--c-border)] sm:h-36 sm:w-36">
                <ProjectSleeve
                  slug={study.slug}
                  name={study.name}
                  catalogNo={catalogNo}
                  size="md"
                  className="h-full w-full"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--c-border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--ink)]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${accentDotClass}`}
                      aria-hidden="true"
                    />
                    <span>{study.eyebrow}</span>
                  </span>
                  <span className="font-mono-code text-xs text-[var(--muted)]">
                    Catalogue {catalogNo} · Liner Notes
                  </span>
                </div>

                <h1 className="font-display text-3xl font-normal leading-[1.08] text-[var(--ink)] sm:text-4xl lg:text-5xl">
                  {study.headline}
                </h1>

                <p className="max-w-3xl text-base leading-relaxed text-[var(--muted)]">
                  {study.summary}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={study.sandboxHref}
                    className="btn-press inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--ink)] px-5 text-[14px] font-medium text-[var(--bg)] hover:opacity-90"
                  >
                    <span>Drop the needle → sandbox</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/?record=${study.slug}`}
                    className="btn-press inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-5 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--fr-accent)]"
                  >
                    <ArrowLeft className="h-4 w-4 text-[var(--fr-accent)]" aria-hidden="true" />
                    <span>Back to the wall</span>
                  </Link>
                  <a
                    href={study.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-press inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--c-border)] bg-[var(--bg)] px-4 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--fr-gold)]"
                  >
                    <Github className="h-4 w-4 text-[var(--fr-gold)]" aria-hidden="true" />
                    <span>Source on GitHub</span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* A1 · Overview & Verified KPI Ledger */}
          <section id="overview" aria-label="Verified headline metrics" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-normal text-[var(--ink)] sm:text-3xl">
                <span className="mr-2 font-mono-code text-sm text-[var(--fr-accent)]">
                  A1
                </span>
                Overview &amp; Verified Metrics
              </h2>
              <span className="font-mono-code text-xs text-[var(--muted)]">
                Reproduced offline in CI
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {study.headlineMetrics.map((metric) => (
                <div key={metric.label} className="card min-w-0 p-5">
                  <div className="font-mono-code text-xs text-[var(--muted)]">
                    {metric.label}
                  </div>
                  <div
                    className={`mt-2 font-display text-3xl font-normal tabular-nums ${accentTextClass}`}
                  >
                    {metric.value}
                  </div>
                  <div className="mt-1.5 font-mono-code text-xs text-[var(--c-text)]">
                    {metric.note}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* A2 · Interactive 5-Stage Pipeline Architecture Explorer */}
          <section
            id="architecture"
            className="space-y-4"
            aria-label="Interactive pipeline architecture"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-normal text-[var(--ink)] sm:text-3xl">
                <span className="mr-2 font-mono-code text-sm text-[var(--fr-accent)]">
                  A2
                </span>
                Pipeline Architecture
              </h2>
              <span className="font-mono-code text-xs text-[var(--muted)]">
                Select any stage to inspect module contracts &amp; guards
              </span>
            </div>
            <ArchitectureExplorer study={study} />
          </section>

          {/* A3 · Verified Benchmark Comparison Table */}
          <section
            id="evaluation"
            className="card min-w-0 space-y-4"
            aria-label="Verified benchmark comparison"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="card__title">
                  <span className="mr-2 font-mono-code text-xs text-[var(--fr-accent)]">
                    A3
                  </span>
                  {study.benchmarkTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {study.benchmarkSubtitle}
                </p>
              </div>
              <span className="rounded-md border border-[var(--c-border)] bg-[var(--bg)] px-2.5 py-1 font-mono-code text-xs text-[var(--fr-gold)]">
                Verified Eval Ledger
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--c-border)] bg-[var(--bg)]">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--c-border)] font-mono-code text-xs tracking-wider text-[var(--muted)] uppercase">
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
                      className={`border-b border-[var(--c-border)] last:border-b-0 ${
                        row.highlight ? "bg-[var(--fr-accent-soft)]" : ""
                      }`}
                    >
                      <th
                        scope="row"
                        className="px-4 py-3 font-mono-code text-xs font-medium whitespace-nowrap text-[var(--ink)]"
                      >
                        {row.label}
                      </th>
                      <td
                        className={`px-4 py-3 font-mono-code text-xs tabular-nums ${accentTextClass}`}
                      >
                        {row.cells[0]}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs text-[var(--ink)] tabular-nums">
                        {row.cells[1]}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs text-[var(--emerald)] tabular-nums">
                        {row.cells[2]}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--muted)]">
                        {row.cells[3]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="font-mono-code text-xs text-[var(--muted)]">
              Scope: {study.benchmarkScopeNote}
            </p>
          </section>

          {/* A4 · Engineering Trade-Offs & Implementation Stack */}
          <section
            id="tradeoffs"
            className="space-y-8"
            aria-label="Engineering trade-offs and failure modes"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-normal text-[var(--ink)] sm:text-3xl">
                  <span className="mr-2 font-mono-code text-sm text-[var(--fr-accent)]">
                    A4
                  </span>
                  Engineering Trade-Offs &amp; Failure Modes
                </h2>
                <span className="font-mono-code text-xs text-[var(--muted)]">
                  Measured compromises in production code
                </span>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {study.tradeoffs.map((item) => (
                  <article key={item.id} className="card min-w-0 space-y-4 p-6">
                    <h3 className="text-base leading-snug font-medium text-[var(--ink)]">
                      {item.title}
                    </h3>

                    <div className="space-y-3 text-[13px] leading-relaxed">
                      <div>
                        <div className="font-mono-code text-[11px] tracking-wider text-[var(--fr-accent)] uppercase">
                          Decision
                        </div>
                        <p className="mt-0.5 text-[var(--ink)]">{item.decision}</p>
                      </div>
                      <div>
                        <div className="font-mono-code text-[11px] tracking-wider text-[var(--fr-gold)] uppercase">
                          Trade-Off
                        </div>
                        <p className="mt-0.5 text-[var(--muted)]">{item.tradeoff}</p>
                      </div>
                      <div>
                        <div className="font-mono-code text-[11px] tracking-wider text-[var(--emerald)] uppercase">
                          Mitigation
                        </div>
                        <p className="mt-0.5 text-[var(--c-text)]">{item.mitigation}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div
              className="card min-w-0 space-y-6"
              aria-label="Technology stack and next case study"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="card__title">Implementation Stack</h3>
                <Link
                  href={`/projects/${sibling.slug}`}
                  className="btn-press inline-flex items-center gap-1.5 text-sm font-medium text-[var(--fr-gold)] hover:text-[var(--ink)]"
                >
                  <span>Next pressing: {sibling.name}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {study.stackGroups.map((group) => (
                  <div
                    key={group.category}
                    className="min-w-0 space-y-2.5 rounded-xl border border-[var(--c-border)] bg-[var(--bg)] p-4"
                  >
                    <div className="font-mono-code text-xs text-[var(--muted)]">
                      {group.category}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-md border border-[var(--c-border)] bg-[var(--surface)] px-2 py-0.5 font-mono-code text-xs text-[var(--ink)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[var(--c-border)] bg-[var(--surface)] py-12">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--muted)]">
          <span>
            {PROFILE.handle} · {study.name} Liner Notes
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <BackToWallLink
              fallbackSlug={study.slug}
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
              href="/sandboxes/docextract"
              className="transition-colors hover:text-[var(--ink)]"
            >
              DocExtract Sandbox
            </Link>
            <Link
              href={`/projects/${sibling.slug}`}
              className="transition-colors hover:text-[var(--ink)]"
            >
              {sibling.name}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
