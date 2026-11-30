export type CaseStudySlug = "helpdesk-agent" | "docextract";

export interface HeadlineMetric {
  readonly label: string;
  readonly value: string;
  readonly note: string;
}

export interface PipelineStageNode {
  readonly stepNumber: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly modules: readonly string[];
  readonly inputContract: string;
  readonly outputContract: string;
  readonly mechanism: string;
  readonly safetyGuard: string;
}

export interface BenchmarkComparisonRow {
  readonly label: string;
  readonly cells: readonly [string, string, string, string];
  readonly highlight?: boolean;
}

export interface EngineeringTradeoff {
  readonly id: string;
  readonly title: string;
  readonly decision: string;
  readonly tradeoff: string;
  readonly mitigation: string;
}

export interface StackGroup {
  readonly category: string;
  readonly items: readonly string[];
}

export interface CaseStudy {
  readonly slug: CaseStudySlug;
  readonly name: string;
  readonly eyebrow: string;
  readonly headline: string;
  readonly summary: string;
  readonly repoUrl: string;
  readonly sandboxHref: string;
  readonly sandboxLabel: string;
  readonly panelTheme: "sky" | "sand";
  readonly accentColor: "sky" | "gold";
  readonly headlineMetrics: readonly HeadlineMetric[];
  readonly stages: readonly PipelineStageNode[];
  readonly benchmarkTitle: string;
  readonly benchmarkSubtitle: string;
  readonly benchmarkScopeNote: string;
  readonly benchmarkColumns: readonly [string, string, string, string, string];
  readonly benchmarkRows: readonly BenchmarkComparisonRow[];
  readonly tradeoffs: readonly EngineeringTradeoff[];
  readonly stackGroups: readonly StackGroup[];
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "helpdesk-agent",
    name: "helpdesk-agent",
    eyebrow: "Case Study 01 · Hybrid RAG & stdio MCP",
    headline: "Grounded IT support automation with hybrid RRF and MCP ticketing.",
    summary:
      "Production RAG and ticketing agent pairing Okapi BM25 + dense Qdrant embeddings fused with Reciprocal Rank Fusion (k=60), cross-encoder reranking, LangGraph tool execution over stdio MCP, and SQLite + InfluxDB telemetry.",
    repoUrl: "https://github.com/Exryz/helpdesk-agent",
    sandboxHref: "/sandboxes/rag",
    sandboxLabel: "Launch live RAG + MCP sandbox",
    panelTheme: "sky",
    accentColor: "sky",
    headlineMetrics: [
      { label: "Hit@4 (All Modes)", value: "100.0%", note: "37 retrieval eval rows" },
      { label: "Dense / Hybrid Rerank MRR", value: "0.982 / 0.966", note: "50-query eval dataset" },
      { label: "Automated Tests", value: "89", note: "pytest + Chromium Playwright" },
      { label: "Agent Loop Cap", value: "6 steps", note: "LangGraph max_agent_steps" },
    ],
    stages: [
      {
        stepNumber: "01",
        shortLabel: "KB Ingest",
        title: "Markdown Heading Chunking & Polling Watcher",
        modules: [
          "src/helpdesk/ingest.py",
          "src/helpdesk/retrieval/documents.py",
          "src/helpdesk/retrieval/watcher.py",
        ],
        inputContract: "30 markdown IT runbooks under data/kb/ with YAML category/priority headers.",
        outputContract: "Normalized document chunks (merge <200 chars, hard cap 1200 chars) + SHA-256 digest.",
        mechanism:
          "Splits runbooks cleanly along ## section headings rather than arbitrary fixed token cuts, preserving multi-step remediation checklists inside single retrieval units while the polling watcher detects edits on disk.",
        safetyGuard:
          "SHA-256 fingerprint diffing prevents duplicate vector ingestion and triggers atomic re-indexing only when markdown content changes.",
      },
      {
        stepNumber: "02",
        shortLabel: "BM25 + RRF",
        title: "Dual Lexical-Vector Indexing & RRF (k=60)",
        modules: [
          "src/helpdesk/retrieval/bm25.py",
          "src/helpdesk/retrieval/dense.py",
          "src/helpdesk/retrieval/hybrid.py",
        ],
        inputContract: "Raw user troubleshooting query + candidate_k=20 per retriever.",
        outputContract: "Fused candidate list ordered by Reciprocal Rank Fusion score 1/(60+r1) + 1/(60+r2).",
        mechanism:
          "Pairs rank-bm25 exact lexical scoring for BitLocker keys, error codes, and KB IDs with Qdrant + fastembed BAAI/bge-small-en-v1.5 semantic similarity for paraphrased user symptoms.",
        safetyGuard:
          "Persists corpus hashes in index_state.json and rebuilds the Qdrant collection cleanly on hash drift; exposes HashingEmbedder as an offline deterministic test double.",
      },
      {
        stepNumber: "03",
        shortLabel: "Reranking",
        title: "Cross-Encoder Pairwise Relevance Scoring",
        modules: ["src/helpdesk/retrieval/models.py"],
        inputContract: "Top RRF-fused candidate chunks paired with the original query text.",
        outputContract: "Final top-4 grounded runbooks scored jointly across query-document tokens.",
        mechanism:
          "Applies Xenova/ms-marco-MiniLM-L-6-v2 cross-attention scoring to re-order bi-encoder and BM25 candidates before prompt synthesis.",
        safetyGuard:
          "Graceful fallback preserves RRF ranking order if model weights are disabled in offline CI test runs.",
      },
      {
        stepNumber: "04",
        shortLabel: "LangGraph + MCP",
        title: "Bounded Agent State Machine & stdio MCP Server",
        modules: [
          "src/helpdesk/agent/graph.py",
          "src/helpdesk/agent/tool_backend.py",
          "src/helpdesk/mcp_server/server.py",
          "src/helpdesk/browser/autofill.py",
        ],
        inputContract: "Top-4 grounded runbook citations + conversation message state.",
        outputContract: "Cited response or typed ticket mutation (create_ticket, get_ticket, Playwright autofill).",
        mechanism:
          "Executes a retrieve -> agent <-> tools graph over LiteLLM/ScriptedLLM, dispatching FastMCP stdio tool calls for P1/P2 escalations and automating web ticket forms with Playwright.",
        safetyGuard:
          "Enforces max_agent_steps=6 to terminate tool cycles and isolates stdio_client in a dedicated asyncio.Task to respect anyio cancel-scope task affinity.",
      },
      {
        stepNumber: "05",
        shortLabel: "API & Telemetry",
        title: "FastAPI SSE Streaming, Signed Webhooks & InfluxDB",
        modules: [
          "src/helpdesk/api/main.py",
          "src/helpdesk/api/webhooks.py",
          "src/helpdesk/telemetry.py",
          "src/helpdesk/ui/app.py",
        ],
        inputContract: "HTTP JSON /chat requests, SSE /chat/stream clients, and Slack/Teams events.",
        outputContract: "Token-streamed answers, SQLite audit trails, and /metrics/influx line protocol.",
        mechanism:
          "Serves dual UI/API entry points via Chainlit and FastAPI while logging per-turn token counts, latencies, and tool outcomes into SQLite requests/llm_calls/conversation_messages tables.",
        safetyGuard:
          "Verifies incoming webhook payloads with constant-time HMAC-SHA256 signature verification before dispatching ticket workflows.",
      },
    ],
    benchmarkTitle: "Retrieval Mode Comparison (evals/results/latest.md)",
    benchmarkSubtitle:
      "50-query eval suite (35 kb_answer, 10 ticket_action, 5 out_of_scope) · 37 retrieval rows",
    benchmarkScopeNote:
      "All metrics computed deterministically by evals/run_evals.py against the 30-article runbook KB.",
    benchmarkColumns: ["Retrieval Mode", "Hit@4", "MRR", "Hit@1", "Operational Role"],
    benchmarkRows: [
      {
        label: "bm25 (Okapi lexical)",
        cells: ["100.0%", "0.9685", "94.6%", "Strong exact matching on error codes and runbook IDs"],
      },
      {
        label: "dense (bge-small + Qdrant)",
        cells: ["100.0%", "0.9820", "97.3%", "Highest MRR on the 30-article semantic corpus"],
      },
      {
        label: "hybrid (RRF k=60)",
        cells: ["100.0%", "0.9730", "94.6%", "Merges BM25 + Qdrant top-20 lists without rescoring"],
      },
      {
        label: "hybrid_rerank (production default)",
        cells: [
          "100.0%",
          "0.9662",
          "94.6%",
          "Default mode pairing lexical coverage with MiniLM cross-encoder",
        ],
        highlight: true,
      },
    ],
    tradeoffs: [
      {
        id: "dense-vs-rerank",
        title: "Dense MRR (0.9820) vs. Hybrid Rerank (0.9662)",
        decision: "Keep hybrid_rerank as the production default despite dense scoring +0.0158 MRR higher.",
        tradeoff:
          "On a 30-article corpus, RRF + MiniLM cross-encoder swapping introduces minor top-3 permutation noise compared with pure bi-encoder rankings.",
        mitigation:
          "Hybrid fusion guarantees exact BitLocker/hex error-code matches via BM25 where semantic embeddings degrade on opaque identifiers.",
      },
      {
        id: "anyio-task-actor",
        title: "anyio Cancel-Scope Affinity for stdio MCP",
        decision: "Isolate FastMCP stdio_client lifetime inside one dedicated asyncio.Task actor.",
        tradeoff:
          "Sharing an async stdio subprocess directly across request handlers triggers anyio cancel-scope cross-task teardown panics.",
        mitigation:
          "McpToolBackend serializes queue calls to a pinned owner task, while LocalToolBackend remains swappable in-process for fast unit tests.",
      },
      {
        id: "atomic-qdrant-rebuild",
        title: "Atomic SHA-256 Corpus Rebuilds vs. Incremental Patching",
        decision: "Drop and rebuild the Qdrant collection whenever index_state.json hash changes.",
        tradeoff:
          "Rebuilding is O(N) over all runbooks rather than incrementally patching modified headings during hot-reloads.",
        mitigation:
          "Eliminates orphaned vector chunks completely and finishes in sub-second time for focused internal runbook KBs.",
      },
    ],
    stackGroups: [
      { category: "Retrieval & Embeddings", items: ["Qdrant", "rank-bm25", "FastEmbed", "Cross-Encoder"] },
      { category: "Agent & Tooling", items: ["LangGraph", "LiteLLM", "FastMCP (stdio)", "Playwright"] },
      { category: "Serving & Observability", items: ["FastAPI SSE", "SQLite", "InfluxDB Lines", "Chainlit"] },
      { category: "Verification", items: ["89 pytest tests", "Chromium E2E", "HMAC-SHA256 Webhooks"] },
    ],
  },
  {
    slug: "docextract",
    name: "docextract",
    eyebrow: "Case Study 02 · Document AI & Decimal Validator",
    headline: "Layout-grounded invoice extraction governed by exact Decimal rules.",
    summary:
      "End-to-end document intelligence pipeline pairing pypdfium2 + RapidOCR extraction, validation-error repair loops, normalized [0, 1] bounding-box grounding, 7 deterministic Decimal rules + ISO-7064 IBAN mod-97, and HTMX review workflows.",
    repoUrl: "https://github.com/Exryz/docextract",
    sandboxHref: "/sandboxes/docextract",
    sandboxLabel: "Launch live validator sandbox",
    panelTheme: "sand",
    accentColor: "gold",
    headlineMetrics: [
      { label: "Field Micro F1", value: "100.0%", note: "24-doc offline synthetic eval" },
      { label: "Fault Catch Rate", value: "100.0%", note: "15/15 fault-injected docs" },
      { label: "Bbox Grounding", value: "99.1%", note: "14.9 ms mean offline eval" },
      { label: "Quality Gate", value: "46 tests", note: "pytest + mypy --strict" },
    ],
    stages: [
      {
        stepNumber: "01",
        shortLabel: "Ingest & Deskew",
        title: "Magic-Byte Sniffing, 300 DPI Rasterization & Deskew",
        modules: [
          "src/docextract/ingest/sniffer.py",
          "src/docextract/ingest/splitter.py",
          "src/docextract/vision/preprocess.py",
        ],
        inputContract: "Raw uploaded PDF, PNG, or JPG invoice/receipt bytes.",
        outputContract: "Deduplicated SHA-256 job record and deskewed 300 DPI page rasters.",
        mechanism:
          "Verifies magic bytes before invoking pypdfium2 to render PDF pages at 300 DPI, then runs coarse-to-fine horizontal projection deskewing and adaptive binarization for rotated scans.",
        safetyGuard:
          "Rejects spoofed MIME headers at ingest and rejects duplicate binary uploads early via SHA-256 content addressing.",
      },
      {
        stepNumber: "02",
        shortLabel: "Text & RapidOCR",
        title: "Native PDF Charbox Inspection with ONNX RapidOCR Fallback",
        modules: ["src/docextract/vision/pdf_text.py", "src/docextract/vision/ocr.py"],
        inputContract: "Preprocessed page raster + optional embedded PDF vector stream.",
        outputContract: "Ordered page text blocks paired with pixel coordinates.",
        mechanism:
          "Extracts exact embedded text boxes natively for digital PDFs to skip optical inference, falling back cleanly to CPU ONNX RapidOcrEngine on scanned invoices or POS thermal receipts.",
        safetyGuard:
          "Unifies both extraction paths behind one canonical word-token contract so downstream schemas stay format-agnostic.",
      },
      {
        stepNumber: "03",
        shortLabel: "Repair Extraction",
        title: "Typed Pydantic Decimal Extraction & Validation Repair Loop",
        modules: [
          "src/docextract/schemas/document.py",
          "src/docextract/schemas/money.py",
          "src/docextract/extract/runner.py",
          "src/docextract/extract/prompts.py",
        ],
        inputContract: "OCR text transcript + strict Pydantic JSON schema contract.",
        outputContract: "Validated Decimal invoice model quantized HALF_UP to currency minor units.",
        mechanism:
          "Executes LiteLLM JSON-mode extraction across 1 + max_repair_attempts passes, feeding exact JSONDecodeError or Pydantic ValidationError diagnostics back via build_repair_message.",
        safetyGuard:
          "Stores monetary values strictly as Python Decimal (0.01 standard, 1 for JPY) so floating-point precision drift never enters financial totals.",
      },
      {
        stepNumber: "04",
        shortLabel: "Bbox Grounding",
        title: "Normalized [0, 1] Coordinate Mapping",
        modules: ["src/docextract/schemas/grounding.py", "src/docextract/extract/runner.py"],
        inputContract: "Extracted scalar fields, line items, and OCR token geometry.",
        outputContract: "Normalized [0.0, 1.0] BoundingBox tuples rounded to 6 decimal places.",
        mechanism:
          "Matches extracted vendor, date, IBAN, line-item, and total strings against page tokens and converts pixel rectangles into resolution-independent [0, 1] coordinates.",
        safetyGuard:
          "Records ungrounded fields transparently into confidence telemetry rather than inventing synthetic overlay boxes.",
      },
      {
        stepNumber: "05",
        shortLabel: "7-Rule & HITL",
        title: "Deterministic Financial Audit, Mod-97 & Review Queue",
        modules: [
          "src/docextract/validate/rules.py",
          "src/docextract/validate/checksums.py",
          "src/docextract/jobs/queue.py",
          "src/docextract/scoring/confidence.py",
          "src/docextract/ui/router.py",
          "src/docextract/api/webhooks.py",
        ],
        inputContract: "Grounded invoice schema + historical SQLModel posted invoice ledger.",
        outputContract: "verified vs needs_review status, HTMX review UI, CSV/JSON/PNG & HMAC webhooks.",
        mechanism:
          "Evaluates 7 rules within ±0.02 tolerance plus ISO-7064 mod-97 IBAN verification and duplicate vendor+invoice detection; routes failures into an interactive HTMX SVG review queue.",
        safetyGuard:
          "Any ERROR severity finding multiplies rule_score by 0.15, making silent auto-approval of mathematically inconsistent invoices impossible.",
      },
    ],
    benchmarkTitle: "Synthetic Document Evaluation (evals/results/latest.md)",
    benchmarkSubtitle:
      "24 synthetic documents (9 clean/rotated scans + 15 fault-injected) across 3 layout templates",
    benchmarkScopeNote:
      "Offline benchmark using ScriptedLLM (14.9 ms mean latency) to isolate OCR grounding, rule engine precision, and fault catching.",
    benchmarkColumns: [
      "Document Layout / Slice",
      "Field Micro F1",
      "Bbox Grounding",
      "Fault Catch",
      "Verification Notes",
    ],
    benchmarkRows: [
      {
        label: "corporate_table",
        cells: ["100.0%", "99.1%", "100.0%", "Multi-row cloud SKUs with wire IBAN mod-97 checks"],
      },
      {
        label: "modern_sidebar",
        cells: ["100.0%", "99.2%", "100.0%", "Sidebar invoice metadata, multi-tax and date rules"],
      },
      {
        label: "thermal_receipt",
        cells: ["100.0%", "98.9%", "100.0%", "Narrow POS receipts including 3.5° rotated PNG scans"],
      },
      {
        label: "Aggregate (24 synthetic docs)",
        cells: [
          "100.0%",
          "99.1%",
          "100.0%",
          "14.9 ms mean end-to-end offline deterministic eval",
        ],
        highlight: true,
      },
    ],
    tradeoffs: [
      {
        id: "scripted-offline-eval",
        title: "Offline Deterministic Eval Scope (ScriptedLLM)",
        decision: "Keep CI benchmarks offline via ScriptedLLM paired with Faker/Pillow synthetic fault injection.",
        tradeoff:
          "100.0% Field Micro F1 validates extraction repair, bounding-box mapping, and deterministic fault rules rather than live third-party VLM hallucination rates.",
        mitigation:
          "Explicitly labeled as an offline synthetic benchmark in portfolio ledgers while live API/VLM runs stay configurable through LiteLLM.",
      },
      {
        id: "proportional-token-split",
        title: "Proportional Character-Count OCR Token Splitting",
        decision: "Divide RapidOCR multi-word line bounding boxes proportionally by character count.",
        tradeoff:
          "Sequential first-match grounding is fast on CPU but can approximate boundaries on proportional serif fonts or duplicate numeric amounts.",
        mitigation:
          "Digital PDFs bypass heuristics completely using exact pypdfium2 native character boxes; low grounding scores visibly highlight in HITL review.",
      },
      {
        id: "multiplicative-error-gate",
        title: "Multiplicative Error Gate (0.15x) & Review Re-Scoring",
        decision: "Multiply rule_score by 0.15 on any ERROR rule and force needs_review escalation.",
        tradeoff:
          "Conservative gating routes 100% of math/IBAN/duplicate mismatches to humans; human apply_review re-scores without layout bboxes (ocr_score=1.0).",
        mitigation:
          "Preserves audit provenance in SQLModel while allowing instant human sign-off once arithmetic and IBAN checksums reconcile.",
      },
    ],
    stackGroups: [
      { category: "Vision & OCR", items: ["pypdfium2", "RapidOCR (ONNX)", "Pillow Deskew", "[0,1] Bbox"] },
      { category: "Validation & Schemas", items: ["Pydantic", "Python Decimal", "ISO-7064 Mod-97", "SQLModel"] },
      { category: "API & Human Review", items: ["FastAPI", "Jinja2", "HTMX", "HMAC-SHA256 Webhooks"] },
      { category: "Quality & CI", items: ["46 pytest tests", "mypy --strict", "Docker Compose"] },
    ],
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

export function getSiblingCaseStudy(slug: CaseStudySlug): CaseStudy {
  const sibling = CASE_STUDIES.find((study) => study.slug !== slug);
  if (!sibling) {
    throw new Error("Expected at least two case studies in CASE_STUDIES.");
  }
  return sibling;
}
