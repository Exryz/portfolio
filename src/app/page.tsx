import Link from "next/link";
import { ArrowRight, ArrowUpRight, Disc3, Github } from "lucide-react";
import { ListeningRoom } from "@/components/room/ListeningRoom";
import { ProjectSleeve } from "@/components/room/ProjectSleeve";
import { CASE_STUDIES } from "@/data/case-studies";
import {
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  getTotalAutomatedTests,
} from "@/data/portfolio";
import { buildWallRecords, type WallRecord } from "@/data/records";

function ExperienceTrimBar({ slug }: { slug: string }) {
  if (slug === "nu-laguna") {
    return (
      <div aria-hidden="true" className="-mx-8 -mt-8 mb-6 flex flex-col max-sm:-mx-5 max-sm:-mt-5">
        <div className="h-2 w-full bg-[#243282]" />
        <div className="h-1 w-full bg-[#ffd100]" />
      </div>
    );
  }
  if (slug === "cgi-philippines") {
    return (
      <div aria-hidden="true" className="-mx-8 -mt-8 mb-6 flex flex-col max-sm:-mx-5 max-sm:-mt-5">
        <div className="h-2 w-full bg-[#e11937]" />
        <div className="h-0.5 w-full bg-white/80" />
      </div>
    );
  }
  if (slug === "msc-nu-laguna") {
    return (
      <div aria-hidden="true" className="-mx-8 -mt-8 mb-6 grid h-2 grid-cols-4 max-sm:-mx-5 max-sm:-mt-5">
        <div className="bg-[#f25022]" />
        <div className="bg-[#7fba00]" />
        <div className="bg-[#00a4ef]" />
        <div className="bg-[#ffb900]" />
      </div>
    );
  }
  return null;
}

export default function HomePage() {
  const totalTests = getTotalAutomatedTests();
  const allRecords = buildWallRecords(PROJECTS, CASE_STUDIES, EXPERIENCE);
  const projectRecords = allRecords.filter(
    (rec): rec is WallRecord & {
      project: NonNullable<WallRecord["project"]>;
      caseStudy: NonNullable<WallRecord["caseStudy"]>;
    } => rec.kind === "project" && Boolean(rec.project && rec.caseStudy),
  );
  const experienceRecords = allRecords.filter(
    (rec): rec is WallRecord & {
      experience: NonNullable<WallRecord["experience"]>;
    } => rec.kind !== "project" && Boolean(rec.experience),
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content">
        <noscript>
          <style>{"#catalogue-drawer[hidden]{display:block!important;}"}</style>
        </noscript>

        {/* Interactive Frieren-themed Vinyl Listening Room */}
        <ListeningRoom
          projects={PROJECTS}
          caseStudies={CASE_STUDIES}
          experiences={EXPERIENCE}
        >
          {/* Server-rendered Systems & Experience Shelf / Catalogue */}
          <section
          id="catalogue"
          aria-labelledby="catalogue-heading"
          className="border-t border-[var(--c-border)] bg-[var(--bg)] py-20 sm:py-24"
        >
          <div className="wrap space-y-16">
            <div className="space-y-10">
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
                  const { project, caseStudy, catalogNo, periodLabel, tracks } = record;
                  return (
                    <article
                      key={project.id}
                      id={`record-${project.id}`}
                      className="card card--linked justify-between"
                    >
                      <div>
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
                                {catalogNo} · LP · {periodLabel}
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

            {/* Experience, Leadership & Education Liner-Note Cards */}
            <div
              id="experience-ledger"
              aria-labelledby="experience-heading"
              className="space-y-8 border-t border-[var(--c-border)] pt-14"
            >
              <div className="max-w-2xl">
                <p className="font-mono-code text-xs font-medium tracking-[0.12em] text-[var(--fr-gold)] uppercase">
                  Pressings EX-03 – EX-05
                </p>
                <h3
                  id="experience-heading"
                  className="mt-1.5 font-display text-2xl font-normal leading-tight text-[var(--ink)] sm:text-3xl"
                >
                  Experience, Leadership &amp; Education
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
                  Applied AI engineering internship, student community leadership, and computer science thesis work.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                {experienceRecords.map((record) => {
                  const { experience, catalogNo, theme } = record;
                  return (
                    <article
                      key={experience.id}
                      id={`record-${experience.id}`}
                      className="card card--linked justify-between"
                    >
                      <div>
                        <ExperienceTrimBar slug={experience.id} />

                        <div className="flex items-start gap-4">
                          <Link
                            href={`/?record=${experience.id}`}
                            className="h-24 w-24 shrink-0 overflow-hidden rounded-[4px] shadow-md ring-1 ring-[var(--c-border)]"
                            title={`Mount ${experience.shortName} on the listening wall`}
                          >
                            <ProjectSleeve
                              slug={experience.id}
                              name={experience.shortName}
                              catalogNo={catalogNo}
                              size="sm"
                              className="h-full w-full"
                            />
                          </Link>

                          <div className="min-w-0 flex-1">
                            <div className="font-mono-code text-[11px] font-medium text-[var(--muted)]">
                              {catalogNo} · {experience.period}
                            </div>
                            <h4 className="mt-1 text-base leading-snug font-bold text-[var(--ink)]">
                              {experience.organization}
                            </h4>
                            <p className="mt-0.5 font-mono-code text-xs text-[var(--c-text)]">
                              {experience.role} · {experience.location}
                            </p>
                          </div>
                        </div>

                        <ul className="mt-5 space-y-3 border-t border-[var(--c-border)] pt-4">
                          {experience.highlights.map((item) => (
                            <li key={item.code} className="text-[13.5px] leading-relaxed">
                              <div className="flex items-baseline gap-2">
                                <span
                                  className="font-mono-code text-[11px] font-semibold"
                                  style={{ color: theme.accentPrimary }}
                                >
                                  {item.code}
                                </span>
                                <span className="font-semibold text-[var(--ink)]">
                                  {item.title}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[13px] text-[var(--muted)]">
                                {item.detail}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 border-t border-[var(--c-border)] pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {experience.stack.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-[var(--c-border)] bg-[var(--fr-bg)] px-2 py-0.5 font-mono-code text-[11px] text-[var(--ink)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <Link
                            href={`/?record=${experience.id}`}
                            className="btn-press inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ink)] hover:text-[var(--fr-accent)]"
                          >
                            <Disc3
                              className="h-3.5 w-3.5"
                              style={{ color: theme.accentPrimary }}
                              aria-hidden="true"
                            />
                            <span>Mount on listening wall</span>
                          </Link>

                          {experience.relatedHref && experience.relatedLabel ? (
                            <Link
                              href={experience.relatedHref}
                              className="btn-press inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--fr-accent)] hover:text-[var(--ink)]"
                            >
                              <span>{experience.relatedLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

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
                Repositories &amp; Sandboxes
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
                    href="/?record=cgi-philippines"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    EX-03 · CGI Philippines
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?record=msc-nu-laguna"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    EX-04 · MSC – NU Laguna
                  </Link>
                </li>
                <li>
                  <Link
                    href="/?record=nu-laguna"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    EX-05 · NU Laguna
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
        </ListeningRoom>
      </main>
    </div>
  );
}
