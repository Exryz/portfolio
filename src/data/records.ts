import { CASE_STUDIES, type CaseStudy, type CaseStudySlug } from "./case-studies";
import { PROJECTS, type PortfolioProject } from "./portfolio";

export interface RecordTrack {
  readonly code: string;
  readonly title: string;
  readonly href: string;
}

export interface ProjectRecord {
  readonly slug: CaseStudySlug;
  readonly catalogNo: string;
  readonly year: number;
  readonly spineBg: string;
  readonly spineInk: string;
  readonly accentCss: string;
  readonly project: PortfolioProject;
  readonly caseStudy: CaseStudy;
  readonly tracks: readonly RecordTrack[];
}

export interface ShelfSlot {
  readonly kind: "project" | "blank";
  readonly id: string;
  readonly slug?: CaseStudySlug;
  readonly widthPx: number;
  readonly heightOffsetPx: number;
  readonly blankTone?: 1 | 2 | 3;
}

const RECORD_META: Readonly<
  Record<
    CaseStudySlug,
    {
      catalogNo: string;
      year: number;
      spineBg: string;
      spineInk: string;
      accentCss: string;
    }
  >
> = {
  "helpdesk-agent": {
    catalogNo: "EX-01",
    year: 2026,
    spineBg: "var(--record-helpdesk)",
    spineInk: "var(--record-helpdesk-ink)",
    accentCss: "var(--record-helpdesk)",
  },
  docextract: {
    catalogNo: "EX-02",
    year: 2026,
    spineBg: "var(--record-docextract)",
    spineInk: "var(--record-docextract-ink)",
    accentCss: "var(--record-docextract)",
  },
};

export function buildProjectRecords(
  projects: readonly PortfolioProject[] = PROJECTS,
  caseStudies: readonly CaseStudy[] = CASE_STUDIES,
): readonly ProjectRecord[] {
  return projects.map((project) => {
    const study = caseStudies.find((c) => c.slug === project.id);
    if (!study) {
      throw new Error(`Missing case study metadata for project "${project.id}".`);
    }
    const meta = RECORD_META[project.id];
    const baseHref = `/projects/${project.id}`;

    const tracks: readonly RecordTrack[] = [
      { code: "A1", title: "Overview", href: `${baseHref}#overview` },
      { code: "A2", title: "Architecture", href: `${baseHref}#architecture` },
      { code: "A3", title: "Evaluation", href: `${baseHref}#evaluation` },
      { code: "A4", title: "Trade-offs", href: `${baseHref}#tradeoffs` },
      { code: "B1", title: "Sandbox", href: study.sandboxHref },
    ];

    return {
      slug: project.id,
      catalogNo: meta.catalogNo,
      year: meta.year,
      spineBg: meta.spineBg,
      spineInk: meta.spineInk,
      accentCss: meta.accentCss,
      project,
      caseStudy: study,
      tracks,
    };
  });
}

/**
 * 2 interactive project spines interleaved with 8 decorative blank test-pressing sleeves
 * so the shelf reads like a balanced wooden/plaster listening wall without inventing fake records.
 */
export const SHELF_SLOTS: readonly ShelfSlot[] = [
  { kind: "blank", id: "blank-1", widthPx: 14, heightOffsetPx: -2, blankTone: 1 },
  { kind: "blank", id: "blank-2", widthPx: 16, heightOffsetPx: 1, blankTone: 2 },
  { kind: "blank", id: "blank-3", widthPx: 14, heightOffsetPx: -1, blankTone: 3 },
  { kind: "project", id: "slot-helpdesk-agent", slug: "helpdesk-agent", widthPx: 20, heightOffsetPx: 3 },
  { kind: "blank", id: "blank-4", widthPx: 15, heightOffsetPx: 0, blankTone: 2 },
  { kind: "blank", id: "blank-5", widthPx: 14, heightOffsetPx: -2, blankTone: 1 },
  { kind: "project", id: "slot-docextract", slug: "docextract", widthPx: 20, heightOffsetPx: 2 },
  { kind: "blank", id: "blank-6", widthPx: 15, heightOffsetPx: 1, blankTone: 3 },
  { kind: "blank", id: "blank-7", widthPx: 14, heightOffsetPx: -1, blankTone: 1 },
  { kind: "blank", id: "blank-8", widthPx: 16, heightOffsetPx: 0, blankTone: 2 },
];
