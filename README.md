# Exeryze — AI/ML Engineer Portfolio

An AI/ML engineering portfolio laid out as a Frieren-inspired listening room in Next.js 15. Five themed records sit on the shelf alongside six test-pressing sleeves: **[helpdesk-agent](https://github.com/Exryz/helpdesk-agent)** (`EX-01`), **[docextract](https://github.com/Exryz/docextract)** (`EX-02`), **CGI Philippines** (`EX-03` internship), **MSC – NU Laguna** (`EX-04` organization leadership), and **NU Laguna** (`EX-05` education).

| Silver Morning (Day) | Night of Shooting Stars (Night) |
| :--- | :--- |
| ![Silver Morning listening room](docs/screenshots/room-day.png) | ![Night of Shooting Stars listening room](docs/screenshots/room-night.png) |

## How the Room Maps to the Work

| Room Element | Role in Portfolio | Route / Behavior |
| :--- | :--- | :--- |
| **Record on Shelf** | Flagship AI systems (`EX-01`–`EX-02`) & background (`EX-03`–`EX-05`) | Opens with a welcome block and parked needle; hover lifts spine, click mounts themed sleeve, corner music cover, custom-ringed vinyl disc, and interactive tonearm |
| **Music Companion** | Full-album playback paired per sleeve (`src/data/listening.ts`) | Click **Drop the needle**, the hovering corner album art, the tonearm needle, or `NowPlaying` controls (with `25%` default volume + slider) to play tracks locally or stream via per-album YouTube players + `/api/music` fallback; active playback persists across routes via `RoomAudioProvider` and a floating mini-player dock on subpages |
| **Read the liner notes** | Case study (`A1`–`A4`) or experience highlights (`A1`–`A3`) | `/projects/[slug]`, `/#experience-ledger`, or `/#catalogue` |
| **Drop the needle** | Live interactive sandbox (`B1`) | `/sandboxes/rag` or `/sandboxes/docextract` |
| **Shareable mount** | Preselected wall record | `/?record=helpdesk-agent`, `docextract`, `cgi-philippines`, `msc-nu-laguna`, or `nu-laguna` |
| **Catalogue (`Shelf`)** | Locked shelf & experience drawer | `/` stays locked to the room until **Shelf** or **Shelf & liner notes** is clicked (accessible without JS via `<noscript>`, crawlers, and keyboard users) |

## Routes & API Endpoints

| Path | Kind | Purpose |
| :--- | :--- | :--- |
| `/` | Static | Interactive listening room (`Wall`), `#catalogue`, and `#experience-ledger` (`Shelf`) |
| `/sandboxes/rag` | Static + Live API | Hybrid Okapi BM25 (`k1=1.5`, `b=0.75`) + dense cosine + RRF (`k=60`) + `stdio` MCP dispatch |
| `/sandboxes/docextract` | Static + Live API | Clickable normalized `[0, 1]` OCR bbox canvas, 7 deterministic `BigInt` decimal rules, ISO-7064 IBAN mod-97, and Pass 1 -> Pass 2 repair loop |
| `/projects/helpdesk-agent` | SSG | Liner-notes deep dive (`A1`–`A4`), 5-stage contract explorer, retrieval comparison ledger, and trade-offs |
| `/projects/docextract` | SSG | Liner-notes deep dive (`A1`–`A4`), 5-stage OCR/repair explorer, 24-doc synthetic eval breakdown, and confidence-gating trade-offs |
| `/api/music` | Dynamic (`GET`) | Validates `?slug=<record>` and returns full album tracklists preferring local `public/audio/<slug>/` files before falling back to Deezer preview URLs (`s-maxage=600`) |
| `/api/sandboxes/rag` | Dynamic (`GET`/`POST`) | Validated hybrid RAG + RRF + MCP JSON-RPC route handler |
| `/api/sandboxes/docextract` | Dynamic (`GET`/`POST`) | Validated exact-decimal validator & deterministic repair handler (`Cache-Control: no-store`) |
| `/opengraph-image` | Static (`image/png`) | Offline-deterministic 1200x630 OpenGraph preview card (`next/og`) |
| `/robots.txt` & `/sitemap.xml` | Static | Search crawler directives (`Disallow: /api/`) and canonical route map |

## Verified System Metrics

| System | Verified Benchmark Highlights | Test Suite | Repository |
| :--- | :--- | :--- | :--- |
| **helpdesk-agent** | `100.0%` Hit@4 across all modes, `0.9820` Dense MRR, `0.9662` Hybrid Rerank MRR (`37` retrieval queries) | `89` pytest + Chromium Playwright | [Exryz/helpdesk-agent](https://github.com/Exryz/helpdesk-agent) |
| **docextract** | `100.0%` Fault Catch & Clean Auto-Approval (`24` offline synthetic docs, `14.9 ms` mean), `99.1%` Bbox Grounding | `46` pytest + `mypy --strict` | [Exryz/docextract](https://github.com/Exryz/docextract) |

## Accessibility & Theme Behavior

- **Real semantic controls**: Project spines render as `<button aria-pressed>` elements with `ArrowLeft` / `ArrowRight` roving focus and global keyboard stepping; wall CTAs are standard Next.js links.
- **Decorative shelves**: Blank test-pressing sleeves are `aria-hidden` and non-focusable.
- **Reduced motion**: `prefers-reduced-motion: reduce` stops the vinyl spin, replaces the looping live wallpaper `<video>` with static `.jpg` posters (`room-day.jpg` / `room-night.jpg`), disables spring travel, and switches view jumps to instant scrolling.
- **No-JS fallback**: The full `#catalogue` benchmarks, liner-note links, and case study routes unlock automatically via `<noscript>` without client JavaScript.
- **Day / Night persistence**: Follows `prefers-color-scheme` on first load (`Silver Morning` vs `Night of Shooting Stars`) and persists manual toggles in `localStorage`.

## Assets, Credits & Music Slot

- **Live room wallpapers**: Ambient moving day and night anime room loops (`public/room/room-day.webm` / `.mp4` / `.jpg` and `public/room/room-night.webm` / `.mp4` / `.jpg`) by **[Caen on Wallsflow](https://wallsflow.com/user/Caen/)**, transcoded locally to `1920x1080` 30fps VP9 + H.264 for fast hardware-decoded web playback.
- **Logo & Favicon**: `public/brand/logo.png` and `src/app/icon.png` are the owner's original sketch.
- **Record sleeve marks**: `public/records/cgi.jpg`, `public/records/msc-nu-laguna.png`, and `public/records/nu-laguna.jpg` identify the owner's internship, community leadership, and university records (`EX-03`–`EX-05`); trademarks remain property of their respective owners.
- **Motif & Palette**: Color tokens and the Blue Moon Weed emblem are adapted from the owner's `frieren-fox` theme. No official Frieren artwork or characters are included; the room palette is inspired by the series.
- **Music Albums & Covers (`public/music/` & `public/audio/`)**: Each vinyl pairs a portfolio sleeve with a full-album soundtrack in `src/data/listening.ts` (`EX-01` *Being Funny in a Foreign Language* by The 1975, `EX-02` *At Their Very Best (Live from Madison Square Garden)* by The 1975, `EX-03` *Red (Taylor's Version)* by Taylor Swift, `EX-04` *FIRESTARTER* by K/DA, `EX-05` *Frieren: Beyond Journey's End* OST by Evan Call). Audio starts muted/idle behind the first-launch welcome modal at `25%` volume and persists continuously across `/`, `/sandboxes/*`, and `/projects/*` via a shared root `RoomAudioProvider` + subpage floating dock. Local `.mp3`/`.m4a` tracks can optionally be dropped into gitignored `public/audio/<slug>/01.mp3`... for offline local playback ahead of YouTube / Deezer fallback streaming. Album artwork thumbnails under `public/music/` belong to their respective recording artists and labels.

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
