export type ProjectId = "helpdesk-agent" | "docextract";
export type ExperienceId = "cgi-philippines" | "msc-nu-laguna" | "nu-laguna";
export type ExperienceKind = "internship" | "organization" | "education";

export interface MetricItem {
  readonly label: string;
  readonly value: string;
  readonly note?: string;
}

export interface PortfolioProject {
  readonly id: ProjectId;
  readonly name: string;
  readonly title: string;
  readonly tagline: string;
  readonly repoUrl: string;
  readonly stack: readonly string[];
  readonly testCount: number;
  readonly evalCountLabel: string;
  readonly metrics: readonly MetricItem[];
  readonly architectureNodes?: readonly string[];
  readonly validationRules?: readonly string[];
}

export interface ExperienceHighlight {
  readonly code: string;
  readonly title: string;
  readonly detail: string;
}

export interface ExperienceEntry {
  readonly id: ExperienceId;
  readonly kind: ExperienceKind;
  readonly catalogNo: string;
  readonly organization: string;
  readonly shortName: string;
  readonly role: string;
  readonly period: string;
  readonly location: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly highlights: readonly ExperienceHighlight[];
  readonly relatedHref?: string;
  readonly relatedLabel?: string;
}

export const PROFILE = {
  handle: "Exeryze",
  name: "Paul Andrei Datinguinoo",
  bio: "I build AI tools for IT support and document review. At CGI Philippines, I worked on a support chatbot and automated ticket lookups.",
  role: "AI/ML Engineer",
  headline: "Grounded RAG agents and verified Document AI pipelines.",
  subheadline:
    "Production AI systems built with hybrid vector-lexical retrieval, cross-encoder reranking, deterministic Decimal validation loops, and stdio MCP tool orchestration.",
  githubUrl: "https://github.com/Exryz",
} as const;

export const PROJECTS: readonly PortfolioProject[] = [
  {
    id: "helpdesk-agent",
    name: "helpdesk-agent",
    title: "helpdesk-agent — Production RAG & MCP IT Support Agent",
    tagline:
      "Hybrid BM25 + dense Qdrant retrieval with cross-encoder reranking, LangGraph tool routing, stdio MCP ticketing, and SQLite/InfluxDB telemetry.",
    repoUrl: "https://github.com/Exryz/helpdesk-agent",
    stack: [
      "Python",
      "LangGraph",
      "LiteLLM",
      "FastAPI",
      "Qdrant",
      "BM25",
      "FastEmbed",
      "MCP",
      "Playwright",
      "InfluxDB",
      "Chainlit",
    ],
    testCount: 89,
    evalCountLabel: "37 labelled queries",
    metrics: [
      { label: "Hit@4 (hybrid_rerank)", value: "100.0%" },
      { label: "Hybrid Rerank MRR", value: "0.966" },
      { label: "Dense MRR", value: "0.982" },
      { label: "Automated Tests", value: "89", note: "pytest + Chromium e2e" },
      { label: "Eval Queries", value: "37" },
    ],
    architectureNodes: [
      "User Query",
      "BM25 + Qdrant RRF",
      "Cross-Encoder Rerank",
      "LangGraph + MCP Tools",
      "InfluxDB Telemetry",
    ],
  },
  {
    id: "docextract",
    name: "docextract",
    title: "docextract — Verified Invoice & Receipt Document AI Pipeline",
    tagline:
      "Layout-aware PDF/ONNX OCR extraction paired with a validation-error repair loop, deterministic Decimal financial rules, and human-in-the-loop review.",
    repoUrl: "https://github.com/Exryz/docextract",
    stack: [
      "Python",
      "FastAPI",
      "Pydantic",
      "LiteLLM",
      "pypdfium2",
      "RapidOCR",
      "SQLModel",
      "Jinja2",
      "HTMX",
      "Docker",
      "mypy --strict",
    ],
    testCount: 46,
    evalCountLabel: "24 synthetic docs",
    metrics: [
      { label: "Clean Auto-Approval", value: "100.0%", note: "9/9 clean synthetic docs" },
      { label: "Fault Catch Rate", value: "100.0%", note: "offline synthetic benchmark" },
      { label: "Bbox Grounding", value: "99.1%" },
      { label: "Automated Tests", value: "46", note: "pytest + mypy --strict" },
      { label: "Eval Docs", value: "24" },
    ],
    validationRules: [
      "line_item_math",
      "subtotal_math",
      "tax_breakdown",
      "grand_total_math",
      "invoice_due_date_order",
      "iban_mod97",
      "duplicate_vendor_invoice",
    ],
  },
] as const;

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    id: "cgi-philippines",
    kind: "internship",
    catalogNo: "EX-03",
    organization: "CGI Philippines Inc.",
    shortName: "CGI Philippines",
    role: "AI/ML Intern",
    period: "Dec 2025 – Jul 2026",
    location: "Taguig, Metro Manila",
    summary:
      "Built an internal Azure OpenAI (GPT-4o mini) RAG support chatbot, Playwright ticket status automation, and structured retrieval knowledge-base articles.",
    stack: [
      "Azure OpenAI",
      "GPT-4o mini",
      "RAG",
      "Playwright",
      "Python",
      "Knowledge Base",
    ],
    highlights: [
      {
        code: "A1",
        title: "Azure OpenAI RAG Bot",
        detail:
          "Built an internal IT support chatbot using Azure OpenAI (GPT-4o mini) and RAG to streamline ticketing and technical support workflows.",
      },
      {
        code: "A2",
        title: "Playwright Ticket Automation",
        detail:
          "Automated ticket data retrieval and status tracking by developing Playwright web-scraping scripts, replacing manual lookups.",
      },
      {
        code: "A3",
        title: "Retrieval KB Documentation",
        detail:
          "Authored technical documentation and structured knowledge-base articles supporting internal teams and the chatbot's retrieval layer.",
      },
    ],
    relatedHref: "/sandboxes/rag",
    relatedLabel: "Related RAG sandbox",
  },
  {
    id: "msc-nu-laguna",
    kind: "organization",
    catalogNo: "EX-04",
    organization: "Microsoft Student Community – NU Laguna",
    shortName: "MSC – NU Laguna",
    role: "AI/ML Lead",
    period: "Jun 2025 – Jul 2026",
    location: "Calamba, Laguna",
    summary:
      "Led AI/ML workshops, bootcamps, beginner learning roadmaps, and applied project mentorship for student developers at NU Laguna.",
    stack: [
      "AI/ML Workshops",
      "Curriculum Design",
      "Technical Mentorship",
      "Microsoft Azure",
      "Python",
    ],
    highlights: [
      {
        code: "A1",
        title: "Workshops & Bootcamps",
        detail:
          "Led the planning and delivery of AI/ML workshops, bootcamps, and hands-on technical training sessions for student developers.",
      },
      {
        code: "A2",
        title: "Roadmaps & Partnerships",
        detail:
          "Designed beginner-friendly learning roadmaps and partnered with speakers, mentors, and partner organizations on technical events.",
      },
      {
        code: "A3",
        title: "Applied Project Mentorship",
        detail:
          "Mentored members through applied AI/ML projects and continuous technical upskilling initiatives.",
      },
    ],
  },
  {
    id: "nu-laguna",
    kind: "education",
    catalogNo: "EX-05",
    organization: "National University Laguna",
    shortName: "NU Laguna",
    role: "B.S. Computer Science",
    period: "Jul 2023 – Jul 2026",
    location: "Calamba, Laguna",
    summary:
      "B.S. Computer Science graduate; authored a real-time exercise form assessment thesis pairing MediaPipe 33-landmark pose estimation with CNN-LSTM and MobileNetV2.",
    stack: [
      "Computer Science",
      "CNN-LSTM",
      "MobileNetV2",
      "MediaPipe",
      "Deep Learning",
      "Python",
    ],
    highlights: [
      {
        code: "A1",
        title: "CNN-LSTM + MobileNetV2 Thesis",
        detail:
          "Developed Real-Time Exercise Form Assessment Using CNN-LSTM and MobileNetV2 for deadlifts and power cleans using MediaPipe 33-landmark pose estimation.",
      },
      {
        code: "A2",
        title: "Real-Time Form Scoring",
        detail:
          "Delivered near real-time continuous form scoring (0–100%) with multimodal corrective feedback.",
      },
      {
        code: "A3",
        title: "ML & Cloud Foundations",
        detail:
          "Completed specialized coursework in Deep Learning, Reinforcement Learning, NLP with Python, Spark Streaming, and Cloud ML (AWS/GCP/Azure).",
      },
    ],
  },
] as const;

export function getProjectById(id: string): PortfolioProject | undefined {
  return PROJECTS.find((project) => project.id === id);
}

export function getExperienceById(id: string): ExperienceEntry | undefined {
  return EXPERIENCE.find((entry) => entry.id === id);
}

export function getTotalAutomatedTests(): number {
  return PROJECTS.reduce((acc, project) => acc + project.testCount, 0);
}
