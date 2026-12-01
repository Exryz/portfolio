# Exeryze — AI/ML Engineer Portfolio

Interactive Next.js 15 portfolio showcasing grounded RAG + `stdio` MCP automation (**[helpdesk-agent](https://github.com/Exryz/helpdesk-agent)**) and verified Document AI validation pipelines (**[docextract](https://github.com/Exryz/docextract)**), featuring live route-handler sandboxes, architecture deep-dive explorers, and benchmark ledgers.

## Routes & API Endpoints

| Path | Kind | Purpose |
| :--- | :--- | :--- |
| `/` | Static | Interactive painterly workbench, verified benchmark ledgers, and system cards |
| `/sandboxes/rag` | Static + Live API | Hybrid Okapi BM25 (`k1=1.5`, `b=0.75`) + dense cosine + RRF (`k=60`) + `stdio` MCP dispatch |
| `/sandboxes/docextract` | Static + Live API | Clickable normalized `[0, 1]` OCR bbox canvas, 7 deterministic `BigInt` decimal rules, ISO-7064 IBAN mod-97, and Pass 1 -> Pass 2 repair loop |
| `/projects/helpdesk-agent` | SSG | 5-stage pipeline contract explorer, retrieval comparison ledger, and production trade-offs |
| `/projects/docextract` | SSG | 5-stage OCR/repair explorer, 24-doc synthetic eval breakdown, and confidence-gating trade-offs |
| `/api/sandboxes/rag` | Dynamic (`GET`/`POST`) | Validated hybrid RAG + RRF + MCP JSON-RPC route handler |
| `/api/sandboxes/docextract` | Dynamic (`GET`/`POST`) | Validated exact-decimal validator & deterministic repair handler (`Cache-Control: no-store`) |
| `/opengraph-image` | Static (`image/png`) | Offline-deterministic 1200x630 OpenGraph preview card (`next/og`) |
| `/robots.txt` & `/sitemap.xml` | Static | Search crawler directives (`Disallow: /api/`) and canonical route map |

## Verified System Metrics

| System | Verified Benchmark Highlights | Test Suite | Repository |
| :--- | :--- | :--- | :--- |
| **helpdesk-agent** | `100.0%` Hit@4 across all modes, `0.9820` Dense MRR, `0.9662` Hybrid Rerank MRR (`37` retrieval queries) | `89` pytest + Chromium Playwright | [Exryz/helpdesk-agent](https://github.com/Exryz/helpdesk-agent) |
| **docextract** | `100.0%` Field Micro F1 & Fault Catch Rate (offline synthetic eval across `24` docs, `14.9 ms` mean), `99.1%` Bbox Grounding | `46` pytest + `mypy --strict` | [Exryz/docextract](https://github.com/Exryz/docextract) |

## Local Development & Verification

```bash
npm install
npm run dev        # Start local Next.js dev server at http://localhost:3000
npm run typecheck  # TypeScript --strict & noUncheckedIndexedAccess check
npm test           # Vitest unit, API route, and React component suite
npm run build      # Production Next.js build
npm run test:e2e   # Boots `next start` and verifies routes, headers, APIs, and OG PNG
```

## Vercel Deployment Notes

- Runs deterministically out of the box with zero external API keys required.
- Optional environment variable: set `NEXT_PUBLIC_SITE_URL` to your deployed domain (defaults to `https://exeryze.vercel.app`) so `metadataBase`, `robots.txt`, and `sitemap.xml` resolve cleanly.
