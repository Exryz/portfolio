import Link from "next/link";
import { ArrowRight, ArrowUpRight, Disc3, Github } from "lucide-react";
import { ListeningRoom } from "@/components/room/ListeningRoom";
import { ProjectSleeve } from "@/components/room/ProjectSleeve";
import { CASE_STUDIES } from "@/data/case-studies";
import { PROFILE, PROJECTS, getTotalAutomatedTests } from "@/data/portfolio";
import { buildProjectRecords } from "@/data/records";

export default function HomePage() {
  const totalTests = getTotalAutomatedTests();
  const projectRecords = buildProjectRecords(PROJECTS, CASE_STUDIES);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content">
        {/* Interactive Frieren-themed Vinyl Listening Room */}
        <ListeningRoom projects={PROJECTS} caseStudies={CASE_STUDIES} />

        {/* Server-rendered Systems Shelf / Catalogue for recruiters, crawlers, and no-JS */}
        <section
          id="catalogue"
          aria-labelledby="catalogue-heading"
          className="border-t border-[var(--c-border)] bg-[var(--bg)] py-20 sm:py-24"
        >
          <div className="wrap space-y-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--c-border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--ink)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--fr-gold)]"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">
                    {totalTests} automated tests across RAG, MCP &amp; Document AI
                  </span>
                </div>

                <h2
                  id="catalogue-heading"
                  className="font-display text-3xl font-normal leading-[1.1] text-[var(--ink)] sm:text-[2.6rem]"
                >
                  Catalogue &amp; verified benchmarks.{" "}
                  <span className="text-[var(--muted)]">
                    {PROFILE.headline}
                  </span>
                </h2>
              </div>

              <a
                href="#top"
                className="btn-press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--c-border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] hover:border-[var(--fr-accent)]"
              >
                <Disc3 className="h-4 w-4 text-[var(--fr-accent)]" aria-hidden="true" />
                <span>Back to listening wall</span>
              </a>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {projectRecords.map((record) => {
                const { project, caseStudy, catalogNo, year, tracks } = record;
                return (
                  <article
                    key={project.id}
                    className="card card--linked justify-between"
                  >
                    <div>
                      {/* Sleeve Header + Liner-Note Summary */}
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                        <Link
                          href={`/?record=${project.id}`}
                          className="group relative h-28 w-28 shrink-0 overflow-hidden rounded-[4px] shadow-md ring-1 ring-[var(--c-border)]"
                          title={`Mount ${project.name} on the listening wall`}
                        >
                          <ProjectSleeve
                            slug={project.id}
                            name={project.name}
                            catalogNo={catalogNo}
                            size="md"
                            className="h-full w-full"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-mono-code text-xs font-medium text-[var(--fr-gold)]">
                              {catalogNo} · LP · {year}
                            </span>
                            <span className="font-mono-code text-xs text-[var(--muted)]">
                              {project.evalCountLabel}
                            </span>
                          </div>

                          <h3 className="mt-1 font-mono-code text-xl font-semibold text-[var(--ink)]">
                            {project.name}
                          </h3>

                          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--c-text)]">
                            {project.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Liner-note Tracklist Preview */}
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {tracks.map((track) => (
                          <Link
                            key={track.code}
                            href={track.href}
                            className="btn-press inline-flex items-center gap-1.5 rounded-md border border-[var(--c-border)] bg-[var(--fr-bg)] px-2.5 py-1 font-mono-code text-[11.5px] text-[var(--ink)] hover:border-[var(--fr-accent)]"
                          >
                            <span className="text-[var(--fr-accent)]">{track.code}</span>
                            <span>{track.title}</span>
                          </Link>
                        ))}
                      </div>

                      {/* Verified Benchmark Ledger */}
                      <ul className="rows mt-5">
                        {project.metrics.map((metric) => (
                          <li key={metric.label}>
                            <span className="text-[14px] text-[var(--muted)]">
                              {metric.label}
                            </span>
                            <span className="font-mono-code text-[14px] font-medium text-[var(--fr-accent)]">
                              {metric.value}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {project.architectureNodes ? (
                        <div className="mt-5">
                          <div className="mb-2 font-mono-code text-[12px] text-[var(--muted)]">
                            Pipeline Stages
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {project.architectureNodes.map((node) => (
                              <span
                                key={node}
                                className="rounded-md border border-[var(--c-border)] bg-[var(--fr-bg)] px-2.5 py-1 font-mono-code text-[12px] text-[var(--ink)]"
                              >
                                {node}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {project.validationRules ? (
                        <div className="mt-5">
                          <div className="mb-2 font-mono-code text-[12px] text-[var(--muted)]">
                            Deterministic Validation Rules
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {project.validationRules.map((rule) => (
                              <span
                                key={rule}
                                className="rounded-md border border-[var(--c-border)] bg-[var(--fr-bg)] px-2.5 py-1 font-mono-code text-[12px] text-[var(--fr-accent)]"
                              >
                                {rule}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-6 border-t border-[var(--c-border)] pt-4">
                      <div className="font-mono-code text-[12.5px] leading-relaxed text-[var(--muted)]">
                        {project.stack.join(" · ")}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <Link
                          href={`/projects/${project.id}`}
                          className="btn-press inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--ink)] hover:text-[var(--fr-accent)]"
                        >
                          <span>Read the liner notes</span>
                          <ArrowRight className="h-4 w-4 text-[var(--fr-gold)]" aria-hidden="true" />
                        </Link>
                        <Link
                          href={caseStudy.sandboxHref}
                          className="btn-press inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--fr-accent)] hover:text-[var(--ink)]"
                        >
                          <span>Drop the needle</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-press inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                        >
                          <span>Source</span>
                          <ArrowUpRight className="h-4 w-4 text-[var(--fr-gold)]" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--c-border)] bg-[var(--surface)] py-14">
        <div className="wrap">
          <div className="grid items-start gap-10 border-b border-[var(--c-border)] pb-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="flex items-center gap-3">
                <img
                  src="/brand/logo.png"
                  alt="Exeryze profile mark"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full border border-[var(--c-border)] bg-white object-cover"
                />
                <span className="font-display text-3xl font-normal text-[var(--ink)]">
                  {PROFILE.handle}
                </span>
              </div>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--muted)]">
                {PROFILE.subheadline}
              </p>
            </div>

            <div className="space-y-2 text-[14px] md:col-span-3">
              <h3 className="font-mono-code text-[12.5px] font-medium text-[var(--fr-gold)]">
                Repositories
              </h3>
              <ul className="space-y-2 text-[var(--muted)]">
                <li>
                  <a
                    href="https://github.com/Exryz/helpdesk-agent"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    helpdesk-agent
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/Exryz/docextract"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    docextract
                  </a>
                </li>
                <li>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--ink)]"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub Profile</span>
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2 text-[14px] md:col-span-3">
              <h3 className="font-mono-code text-[12.5px] font-medium text-[var(--fr-gold)]">
                Listening Room
              </h3>
              <ul className="space-y-2 text-[var(--muted)]">
                <li>
                  <Link
                    href="/?record=helpdesk-agent"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    EX-01 · helpdesk-agent
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?record=docextract"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    EX-02 · docextract
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sandboxes/rag"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    RAG + MCP Sandbox
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sandboxes/docextract"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    DocExtract Sandbox
                  </Link>
                </li>
                <li>
                  <Link
                    href="/projects/helpdesk-agent"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    helpdesk-agent Liner Notes
                  </Link>
                </li>
                <li>
                  <Link
                    href="/projects/docextract"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    docextract Liner Notes
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-[13px] text-[var(--muted)]">
            <span>{PROFILE.handle} · AI/ML Engineer</span>
            <span>Built with Next.js, TypeScript &amp; Tailwind CSS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
