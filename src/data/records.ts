import { CASE_STUDIES, type CaseStudy, type CaseStudySlug } from "./case-studies";
import {
  EXPERIENCE,
  PROJECTS,
  type ExperienceEntry,
  type ExperienceId,
  type PortfolioProject,
} from "./portfolio";

export type RecordSlug = CaseStudySlug | ExperienceId;
export type RecordKind = "project" | "internship" | "organization" | "education";

export interface RecordTrack {
  readonly code: string;
  readonly title: string;
  readonly detail?: string;
  readonly href: string;
}

export interface RecordCta {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface RecordTheme {
  readonly spineBg: string;
  readonly spineInk: string;
  readonly spineTrim: string;
  readonly vinylLabelBg: string;
  readonly vinylLabelRing: string;
  readonly accentPrimary: string;
  readonly accentTrim: string;
  readonly showBlueMoonWeed: boolean;
}

export interface WallRecord {
  readonly slug: RecordSlug;
  readonly kind: RecordKind;
  readonly catalogNo: string;
  readonly periodLabel: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly tracks: readonly RecordTrack[];
  readonly primaryCta: RecordCta;
  readonly secondaryCta: RecordCta;
  readonly theme: RecordTheme;
  readonly project?: PortfolioProject;
  readonly caseStudy?: CaseStudy;
  readonly experience?: ExperienceEntry;
}

export interface ShelfSlot {
  readonly kind: "record" | "blank";
  readonly id: string;
  readonly slug?: RecordSlug;
  readonly widthPx: number;
  readonly heightOffsetPx: number;
  readonly blankTone?: 1 | 2 | 3;
}

const RECORD_THEMES: Readonly<Record<RecordSlug, RecordTheme>> = {
  "helpdesk-agent": {
    spineBg: "var(--record-helpdesk)",
    spineInk: "var(--record-helpdesk-ink)",
    spineTrim: "#c9d8ff",
    vinylLabelBg: "#4a6fd0",
    vinylLabelRing: "#dbe6ff",
    accentPrimary: "var(--record-helpdesk)",
    accentTrim: "var(--fr-gold)",
    showBlueMoonWeed: true,
  },
  docextract: {
    spineBg: "var(--record-docextract)",
    spineInk: "var(--record-docextract-ink)",
    spineTrim: "#f5e3b8",
    vinylLabelBg: "#b98f46",
    vinylLabelRing: "#f7e6be",
    accentPrimary: "var(--record-docextract)",
    accentTrim: "var(--fr-accent)",
    showBlueMoonWeed: true,
  },
  "cgi-philippines": {
    spineBg: "#d41734",
    spineInk: "#ffffff",
    spineTrim: "#ffffff",
    vinylLabelBg: "#d41734",
    vinylLabelRing: "#ffffff",
    accentPrimary: "#d41734",
    accentTrim: "#f59ea9",
    showBlueMoonWeed: false,
  },
  "msc-nu-laguna": {
    spineBg: "#0067b8",
    spineInk: "#ffffff",
    spineTrim: "#ffb900",
    vinylLabelBg: "#0067b8",
    vinylLabelRing: "#00a4ef",
    accentPrimary: "#0078d4",
    accentTrim: "#ffb900",
    showBlueMoonWeed: false,
  },
  "nu-laguna": {
    spineBg: "#243282",
    spineInk: "#ffd100",
    spineTrim: "#ffd100",
    vinylLabelBg: "#243282",
    vinylLabelRing: "#ffd100",
    accentPrimary: "#2e3d99",
    accentTrim: "#ffd100",
    showBlueMoonWeed: false,
  },
};

const KIND_EYEBROW: Readonly<Record<ExperienceEntry["kind"], string>> = {
  internship: "INTERNSHIP · 2025–2026",
  organization: "LEADERSHIP · 2025–2026",
  education: "EDUCATION · 2023–2026",
};

export function buildWallRecords(
  projects: readonly PortfolioProject[] = PROJECTS,
  caseStudies: readonly CaseStudy[] = CASE_STUDIES,
  experiences: readonly ExperienceEntry[] = EXPERIENCE,
): readonly WallRecord[] {
  const projectRecords: WallRecord[] = projects.map((project, idx) => {
    const study = caseStudies.find((c) => c.slug === project.id);
    if (!study) {
      throw new Error(`Missing case study metadata for project "${project.id}".`);
    }
    const catalogNo = idx === 0 ? "EX-01" : "EX-02";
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
      kind: "project",
      catalogNo,
      periodLabel: "2026",
      eyebrow: `LP · 2026 · ${catalogNo}`,
      title: project.name,
      summary: project.tagline,
      stack: project.stack,
      tracks,
      primaryCta: {
        label: "Read the liner notes",
        href: baseHref,
      },
      secondaryCta: {
        label: "Drop the needle",
        href: study.sandboxHref,
      },
      theme: RECORD_THEMES[project.id],
      project,
      caseStudy: study,
    };
  });

  const experienceRecords: WallRecord[] = experiences.map((exp) => {
    const anchorHref = `/#record-${exp.id}`;
    const tracks: readonly RecordTrack[] = exp.highlights.map((h) => ({
      code: h.code,
      title: h.title,
      detail: h.detail,
      href: anchorHref,
    }));

    const secondaryCta: RecordCta =
      exp.id === "cgi-philippines"
        ? { label: "Related RAG sandbox", href: "/sandboxes/rag" }
        : exp.id === "msc-nu-laguna"
          ? { label: "View GitHub", href: "https://github.com/Exryz", external: true }
          : { label: "Full catalogue", href: "/#catalogue" };

    return {
      slug: exp.id,
      kind: exp.kind,
      catalogNo: exp.catalogNo,
      periodLabel: exp.period,
      eyebrow: `${KIND_EYEBROW[exp.kind]} · ${exp.catalogNo}`,
      title: exp.shortName,
      subtitle: `${exp.role} · ${exp.location}`,
      summary: exp.summary,
      stack: exp.stack,
      tracks,
      primaryCta: {
        label: "Read the liner notes",
        href: anchorHref,
      },
      secondaryCta,
      theme: RECORD_THEMES[exp.id],
      experience: exp,
    };
  });

  return [...projectRecords, ...experienceRecords];
}

// Temporary alias so existing components continue to build until updated in Step 2.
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

export function buildProjectRecords(
  projects: readonly PortfolioProject[] = PROJECTS,
  caseStudies: readonly CaseStudy[] = CASE_STUDIES,
): readonly ProjectRecord[] {
  return buildWallRecords(projects, caseStudies, [])
    .filter((rec): rec is WallRecord & { project: PortfolioProject; caseStudy: CaseStudy } =>
      Boolean(rec.project && rec.caseStudy),
    )
    .map((rec) => ({
      slug: rec.project.id,
      catalogNo: rec.catalogNo,
      year: 2026,
      spineBg: rec.theme.spineBg,
      spineInk: rec.theme.spineInk,
      accentCss: rec.theme.accentPrimary,
      project: rec.project,
      caseStudy: rec.caseStudy,
      tracks: rec.tracks,
    }));
}

/**
 * 5 real interactive records (EX-01 through EX-05) interleaved with 6 blank
 * test-pressing sleeves (11 shelf slots total).
 */
export const SHELF_SLOTS: readonly ShelfSlot[] = [
  { kind: "blank", id: "blank-1", widthPx: 14, heightOffsetPx: -2, blankTone: 1 },
  { kind: "record", id: "slot-helpdesk-agent", slug: "helpdesk-agent", widthPx: 20, heightOffsetPx: 3 },
  { kind: "blank", id: "blank-2", widthPx: 14, heightOffsetPx: 0, blankTone: 2 },
  { kind: "record", id: "slot-docextract", slug: "docextract", widthPx: 20, heightOffsetPx: 2 },
  { kind: "blank", id: "blank-3", widthPx: 14, heightOffsetPx: -1, blankTone: 3 },
  { kind: "record", id: "slot-cgi-philippines", slug: "cgi-philippines", widthPx: 19, heightOffsetPx: 2 },
  { kind: "blank", id: "blank-4", widthPx: 14, heightOffsetPx: -2, blankTone: 1 },
  { kind: "record", id: "slot-msc-nu-laguna", slug: "msc-nu-laguna", widthPx: 19, heightOffsetPx: 3 },
  { kind: "blank", id: "blank-5", widthPx: 14, heightOffsetPx: 0, blankTone: 2 },
  { kind: "record", id: "slot-nu-laguna", slug: "nu-laguna", widthPx: 20, heightOffsetPx: 3 },
  { kind: "blank", id: "blank-6", widthPx: 15, heightOffsetPx: -1, blankTone: 3 },
];
