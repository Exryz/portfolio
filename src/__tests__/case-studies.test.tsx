import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectCaseStudyPage, { generateStaticParams } from "@/app/projects/[slug]/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { ArchitectureExplorer } from "@/components/ArchitectureExplorer";
import { CASE_STUDIES, getCaseStudyBySlug } from "@/data/case-studies";

const FORBIDDEN_STRINGS = [
  "datinguinoo",
  "paul andrei",
  "batangas",
  "datinguinoopaulg",
  "+63",
  "cgi",
  "laguna",
  "national university",
  "microsoft student",
  "formcheck",
] as const;

describe("case studies domain data & SEO routes", () => {
  it("exposes two verified case studies with 5 pipeline stages, 3 trade-offs, and zero excluded copy", () => {
    const serialized = JSON.stringify(CASE_STUDIES).toLowerCase();
    for (const forbidden of FORBIDDEN_STRINGS) {
      expect(serialized).not.toContain(forbidden);
    }

    expect(CASE_STUDIES).toHaveLength(2);
    expect(generateStaticParams()).toEqual([
      { slug: "helpdesk-agent" },
      { slug: "docextract" },
    ]);

    for (const study of CASE_STUDIES) {
      expect(study.stages).toHaveLength(5);
      expect(study.tradeoffs).toHaveLength(3);
      expect(study.benchmarkRows.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("emits valid robots.txt and sitemap.xml covering all 5 public routes", () => {
    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toMatch(/\/sitemap\.xml$/);
    expect(Array.isArray(robotsConfig.rules)).toBe(true);
    const firstRule = Array.isArray(robotsConfig.rules) ? robotsConfig.rules[0] : robotsConfig.rules;
    expect(firstRule?.disallow).toContain("/api/");

    const urls = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(urls).toEqual([
      "/",
      "/sandboxes/rag",
      "/sandboxes/docextract",
      "/projects/helpdesk-agent",
      "/projects/docextract",
    ]);
  });
});

describe("ArchitectureExplorer interactive stepper", () => {
  it("switches pipeline stages via button click and next/previous navigation", () => {
    const study = getCaseStudyBySlug("helpdesk-agent");
    expect(study).toBeDefined();
    if (!study) return;

    render(<ArchitectureExplorer study={study} />);

    expect(screen.getByText(/src\/helpdesk\/ingest\.py/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /04\s*LangGraph \+ MCP/i }));
    expect(screen.getByText(/src\/helpdesk\/mcp_server\/server\.py/i)).toBeInTheDocument();
    expect(screen.getByText(/max_agent_steps=6/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next pipeline stage/i }));
    expect(screen.getByText(/src\/helpdesk\/telemetry\.py/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Previous pipeline stage/i }));
    expect(screen.getByText(/src\/helpdesk\/mcp_server\/server\.py/i)).toBeInTheDocument();
  });
});

describe("ProjectCaseStudyPage route", () => {
  it("renders verified metrics, benchmarks, sandbox link, and trade-offs for helpdesk-agent", async () => {
    const ui = await ProjectCaseStudyPage({
      params: Promise.resolve({ slug: "helpdesk-agent" }),
    });
    const { container } = render(ui);
    const renderedText = (container.textContent ?? "").toLowerCase();

    for (const forbidden of FORBIDDEN_STRINGS) {
      expect(renderedText).not.toContain(forbidden);
    }

    expect(screen.getAllByText(/0\.9820/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/0\.9662/).length).toBeGreaterThanOrEqual(1);
    const hrefs = screen.getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(hrefs).toContain("/sandboxes/rag");
    expect(hrefs).toContain("/projects/docextract");
  });

  it("renders verified metrics, benchmarks, sandbox link, and trade-offs for docextract", async () => {
    const ui = await ProjectCaseStudyPage({
      params: Promise.resolve({ slug: "docextract" }),
    });
    const { container } = render(ui);
    const renderedText = (container.textContent ?? "").toLowerCase();

    for (const forbidden of FORBIDDEN_STRINGS) {
      expect(renderedText).not.toContain(forbidden);
    }

    expect(screen.getAllByText(/99\.1%/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/46 tests/i)).toBeInTheDocument();
    const hrefs = screen.getAllByRole("link").map((el) => el.getAttribute("href"));
    expect(hrefs).toContain("/sandboxes/docextract");
    expect(hrefs).toContain("/projects/helpdesk-agent");
  });
});
