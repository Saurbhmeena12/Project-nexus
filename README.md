# Nexus Research Portal

A scientific research analysis and data-visualization portal for the Nexus
Institute's **Quantum Synchronization in Biological Systems** programme —
with AI-powered summaries, methodology explainers, and a research assistant
(powered by Google Gemini when an API key is configured).

## Features

- **Overview** — programme status (progress, nodes, throughput), recent
  findings, and an AI synthesis summary.
- **Analysis** — **live node telemetry** (simulated real-time streaming:
  pick NODE_01–04, pause/resume, 1×/2×/4× speed, live signal/entropy/
  coherence KPIs), plus the recorded temporal signal-vs-entropy chart and
  sub-atomic distribution with working filters (time window, series
  toggles) and a downloadable CSV dataset (`public/dataset_v42.csv`).
- **Methodology** — interactive explainers for the four core research
  techniques, with the research lifecycle.
- **Publications** — year-tabbed, searchable library with expandable
  abstracts and downloadable citations.
- **Team** — researcher profiles with contact links.
- **Science Lab** (`/lab`) — hands-on practical experiments (materials,
  method, safety, observation prompts) whose observations save into the
  Notebook database; searchable New Data explorer with CSV export; and
  the latest science dispatches.
- **Projects** (`/projects`) — research programmes with status,
  progress, leads and tags; filterable by Active / Recruiting / Completed.
- **Free Resources** (`/resources`) — curated free library: research
  papers (arXiv, PubMed Central…), open datasets, free courses,
  UI/UX & design assets (Figma, Google Fonts, Coolors…) and tools —
  searchable with category filters.
- **Lab Notebook** — persistent notes (create/edit/pin/delete/search/tag
  filters) stored in a browser **IndexedDB database** (`src/lib/db.ts`),
  seeded once from `src/data/notes.json`; publication bookmarks persist
  in the same database. Works offline, no backend required.
- **Accent themes** — six switchable themes (Quantum Teal, Solar Amber,
  Ultraviolet, Rose Plasma, Ocean Depth, Verdant) plus a **custom colour
  picker** that derives a full shade scale and harmonious secondary
  automatically; the whole UI — including chart colours — follows,
  persisted across visits.
- **Research Assistant** — floating chat widget with conversation history;
  works offline with locally generated answers when no Gemini key is set.

## Tech stack

React 19 · TypeScript · Vite 8 · Tailwind CSS 4 · React Router 7 ·
Recharts · Motion · Lucide · `@google/genai`

## Quick start

**Prerequisites:** Node.js 20+

```bash
npm install
cp .env.example .env.local   # then set your Gemini key (optional, see below)
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | No | Gemini API key. AI Studio injects this automatically. |
| `VITE_GEMINI_API_KEY` | No | Vite-native equivalent of the above. |
| `VITE_GEMINI_MODEL` | No | Model override (defaults to `gemini-3.6-flash`). |
| `APP_URL` | No | Host URL used for self-referential links (injected by AI Studio). |

> Without an API key the portal runs in **offline mode**: summaries,
> methodology explainers, and the assistant use locally generated content
> derived from `src/data/*.json`, so every page remains fully functional.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm run clean` | Remove `dist/` |

## Routes

| Path | Page |
|---|---|
| `/` | Overview |
| `/analysis` | Signal analysis & dataset export |
| `/methodology` | Research methodology |
| `/publications` | Publications library |
| `/team` | Team profiles |
| `/notebook` | Lab Notebook (IndexedDB) |
| `/lab` | Science Lab — practicals, datasets, science news |
| `/projects` | Research projects |
| `/resources` | Free resources library |
| anything else | 404 page |

## Project structure

```
src/
  components/   Layout, Sidebar, LiveTelemetry, ResearchAssistant
  data/         Static content (research, analysis, publications, team JSON)
  lib/          gemini.ts (AI layer + offline fallbacks), db.ts (IndexedDB), theme.tsx, utils.ts
  pages/        Home, Analysis, Methodology, Publications, Notebook, Team, NotFound
public/         favicon.svg, dataset_v42.csv
```

Content is data-driven: edit the JSON files in `src/data/` to update the
portal without touching components.

## Deployment

The app uses client-side routing, so direct visits to sub-paths need an SPA
fallback rewrite. Rewrites are preconfigured for Vercel (`vercel.json`) and
Netlify (`public/_redirects`); for other hosts, route all paths to
`/index.html`.

## Changelog

### 2.2.0 — Resources, Projects, Science Lab & colour themes

- **Free Resources** (`/resources`): 24 curated free resources across
  Research Papers, Datasets & Data, Courses & Learning, UI/UX & Design,
  and Tools & Publishing — searchable, category-filtered, external links.
- **Science Lab** (`/lab`): four hands-on practicals (enzyme catalysis,
  pendulum physics, DNA extraction, cardboard spectroscope) with a
  one-click "save observation to Notebook" (IndexedDB); a New Data
  explorer over 8 datasets with live search and CSV export; and a
  New in Science dispatch column.
- **Projects** (`/projects`): six research programmes with status
  filters (Active / Recruiting / Completed), animated progress, leads.
- **More research papers:** Publications grows to 8 papers (open
  benchmarks, lab curriculum, research-interface design study).
- **Colour themes:** two new accent themes (Ocean Depth, Verdant) and a
  **custom colour picker** (sidebar palette well) that derives shades
  and a hue-rotated secondary, persisted in localStorage.
- Home gains an "Explore the Platform" strip; sidebar grows to nine
  destinations. All previous behaviour preserved.

### 2.1.0 — Database, Lab Notebook & accent themes

- **New database:** an IndexedDB layer (`src/lib/db.ts`, via `idb`) with
  typed `notes`, `bookmarks`, and `meta` stores — the portal's first
  real persistence, fully client-side (static hosting friendly).
- **New feature — Lab Notebook** (`/notebook`): create/edit/pin/delete
  notes with tags, search, and tag filters; seeded once with sample
  notes; publication **bookmarks** persisted in the same database.
- **Best theme update — accent themes:** the teal/cyan utility scales
  are remapped onto CSS variables, so four themes (Quantum Teal, Solar
  Amber, Ultraviolet, Rose Plasma) re-skin the entire UI — including
  Recharts series colours — instantly. Picker lives in the sidebar;
  choice persists in `localStorage` and is applied pre-paint from
  `index.html` (no flash).

### 2.0.0 — UI redesign + Live Telemetry

- **New UI design ("instrument deck"):** left-sidebar navigation with
  network-status card (mobile drawer + top bar), blueprint-grid backdrop
  with accent glows, Space Grotesk display type, teal→cyan gradient
  accent system replacing the emerald/neutral theme, glassy panel cards,
  animated count-ups, progress ring and signal sparkline on Home, and
  bento-style quick-link tiles.
- **New feature — Live Node Telemetry** on the Analysis page: simulated
  real-time sensor stream per node (NODE_01–04) with play/pause, speed
  control, live KPIs (signal, entropy, coherence index), and a streaming
  chart.
- Favicon redrawn as an atom mark in the new gradient; version bumped
  to 2.0.0. All v1 behaviour (filters, search, downloads, offline AI)
  preserved.

### 1.0.0 — Dec 2026 update

- Upgraded all dependencies to latest majors (Vite 8, React 19.3,
  Tailwind 4.3, `@google/genai` 3, Motion 15, lucide-react 1.x); removed
  unused `express`/`dotenv` scaffolding.
- Gemini default model updated from the deprecated
  `gemini-3-flash-preview` to `gemini-3.6-flash` (configurable), with
  typed, offline fallbacks so the portal works without a key.
- Route-level code splitting, proper 404 page, scroll-to-top on navigation.
- Working UI throughout: Analysis filters, Publications search + citation
  downloads, real navigation/contact links, assistant conversation history
  and suggested prompts.
- Accessibility pass (ARIA labels/pressed/expanded states, visible focus,
  text selection re-enabled) and SEO/meta + favicon.
