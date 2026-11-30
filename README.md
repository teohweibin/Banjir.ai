# Banjir.ai

> Turn photos of a flood-damaged Malaysian home into a ready-to-submit insurance or government aid claim pack.

**Live demo:** [banjirai-lac.vercel.app](https://banjirai-lac.vercel.app/). Click **Try with sample photos** to walk through the full flow (no sign-up, no API key needed).

Banjir.ai guides flood-affected households through documenting room damage, reviewing an itemised RM loss valuation, and assembling an actionable claim pack tailored to Malaysian insurance/takaful policies and federal/state flood assistance (such as NADMA Bantuan Wang Ihsan, JKM, and Pejabat Daerah).

---

## Features

- **3-Step Guided Claim Workflow**
  1. **Capture & Tag Rooms**: Upload or capture up to 10 photos (client-side compressed JPEG) tagged by room (`Living Room`, `Kitchen`, `Bedroom`, `Garage`, `Shopfront`, `Other`).
  2. **AI Damage Scan & Review**: Identifies visible damaged items with normalized bounding boxes, cropped thumbnails, water-line height estimation (`cm`), safety hazards, and mid-range Malaysian market replacement ranges (`RM`). Edit valuations, damage levels, or add missed items manually.
  3. **Tailored Claim Pack**: Generates applicable claim routes, a document checklist, a prioritised action plan (`Today` / `This week` / `Later`), and a formal cover letter ready to copy, print, or share.
- **Offline Demo Mode (`Try with sample photos`)**: Click **Try with sample photos** on the landing screen to walk through the complete 3-step experience using 3 built-in sample room photos (`Living Room`, `Kitchen`, `Bedroom`) with prebuilt trilingual results—no `GEMINI_API_KEY` or live API calls required. Adding/removing custom photos or clicking **Start scanning** automatically switches back to live Gemini analysis.
- **Google Search Grounded Malaysian Research**: Researches current Malaysian federal/state flood aid programmes and home/motor flood insurance rules (including special perils extensions) with grounded official source links.
- **Trilingual UI & Claim Output**: Switch seamlessly between **English (`EN`)**, **Bahasa Melayu (`BM`)**, and **Simplified Chinese (`ZH`)** across the interface, scanned damage descriptions, safety guidance, and generated cover letters.
- **Photo Evidence Gallery & Lightbox**: Browse uploaded photos grouped or filtered by room alongside their matched damaged items, bounding-box previews, and RM valuations.
- **Claim Edit History Log**: Tracks every valuation, damage-level, or manual item change made during review so claimants can audit how their total evolved.
- **Flood Safety & Recovery Guide**: Actionable post-flood safety guidance covering structural stability, electrical hazards, and mould/health prevention—tailored to detected room hazards and paired with Malaysian emergency contacts (`999`, `TNB 15454`).
- **A4 Print-Ready PDF & Export Tools**:
  - Dedicated `@media print` A4 portrait stylesheet exporting the full claim cover summary, routes, documents checklist, itemised inventory table, and 2-column photo evidence grid.
  - One-click **WhatsApp** claim summary sharing, **Google Calendar** deadline reminder links, and local browser **Saved Claim Packs** persistence.
- **SHA-256 Client Response Cache & Toasts**: Caches identical scan and claim-research payloads in `localStorage` using Web Crypto SHA-256 digests to avoid redundant API calls, paired with non-intrusive status/progress toasts.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `motion`
- **Backend**: Node.js, Express 4 (`server.ts`), `tsx`
- **AI & Grounding**: `@google/genai` SDK (`gemini-4-hydrogen`) with structured JSON schemas and Google Search grounding

---

## Project Structure

```text
.
├── public/
│   └── samples/                 # Sample flood-damage photos for Demo Mode
├── src/
│   ├── components/
│   │   ├── ClaimFormScreen.tsx  # Household, state, insurer & route selection
│   │   ├── ClaimPackView.tsx    # Complete claim pack tabs, print & share bar
│   │   ├── ClaimPhotoGallery.tsx# Room-filterable evidence gallery & lightbox
│   │   ├── ClaimResearchScreen.tsx # Live research progress & grounded preview
│   │   ├── CroppedItemThumbnail.tsx # Bounding-box item crops from evidence photos
│   │   ├── EvidencePhotoCarousel.tsx # Interactive photo viewer with bounding boxes
│   │   ├── FloodSafetyGuide.tsx # Post-flood structural, electrical & mould advice
│   │   ├── ItemEditSheet.tsx    # Edit/add damaged items & RM valuations
│   │   ├── LandingScreen.tsx    # Hero, language switcher, saved packs & sample CTA
│   │   ├── ReviewScreen.tsx     # Interactive inventory, water line & hazard review
│   │   ├── ScanScreen.tsx       # Photo uploader, room tagging & scan animation
│   │   ├── StepProgress.tsx     # 3-step workflow indicator
│   │   ├── Toaster.tsx          # Accessible status, progress & error notifications
│   │   └── TopBar.tsx           # App header & language toggle
│   ├── hooks/
│   │   └── useToast.tsx         # Toast state, auto-dismiss & throttling hook
│   ├── i18n/
│   │   └── copy.ts              # EN / BM / ZH translations
│   ├── types/
│   │   └── flood.ts             # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── analysePhotos.ts     # Client call to /api/analyse
│   │   ├── claimAgent.ts        # Client calls to /api/research-claim & /api/draft-claim
│   │   ├── demoData.ts          # Offline demo data for "Try with sample photos"
│   │   ├── imageCompression.ts  # Client-side JPEG resizing & compression
│   │   ├── responseCache.ts     # SHA-256 localStorage caching & URL flags
│   │   ├── samplePhotos.ts      # Sample photo loader
│   │   └── savedClaimPacks.ts   # Local persistence for saved claim packs
│   ├── App.tsx
│   ├── index.css                # Tailwind v4 theme, glass surfaces & A4 print styles
│   └── main.tsx
├── api/
│   └── index.ts                 # Vercel serverless entry for /api/*
├── server/
│   └── api.ts                   # Express app with the Gemini API endpoints
├── server.ts                    # Local dev/production server (API + Vite middleware)
├── vercel.json                  # Vercel build, rewrites & function settings
├── .env.example
├── metadata.json
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** (or Bun)
- A **Gemini API key** (only required for live photo analysis & claim research; **Demo Mode** works without an API key)

### Installation

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env` and add your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

> **Note:** Never commit `.env` or hardcode API keys in source files. All Gemini requests are proxied server-side through `server.ts`.

### Running Locally

Start the development server (Express API + Vite middleware on port `3000`):

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build & Production

```bash
npm run lint     # Type-check with tsc --noEmit
npm run build    # Build client bundle into dist/
NODE_ENV=production npm run start
```

### Deploying to Vercel

The app is deployed at [banjirai-lac.vercel.app](https://banjirai-lac.vercel.app/). Import the repo into Vercel and it picks up `vercel.json` automatically. Add `GEMINI_API_KEY` under **Project → Settings → Environment Variables** to enable live photo analysis; without it, only Demo Mode works.

---

## API Endpoints

All endpoints are defined in `server/api.ts` (served by `server.ts` locally and by `api/index.ts` on Vercel):

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/analyse` | Inspects up to 10 base64 room photos via Gemini multimodal structured output (`items`, `boundingBox`, `waterLine`, `safetyHazards`, `summary`). |
| `POST` | `/api/research-claim` | Runs Google Search grounded research for Malaysian federal/state flood aid and insurance procedures, returning research notes and official source URLs. |
| `POST` | `/api/draft-claim` | Synthesizes claim routes, document checklist, prioritised action plan, and a formal cover letter in the user's chosen language (`English`, `Bahasa Melayu`, or `中文`). |

---

## Developer URL Flags

- `?nocache=1` — Bypasses the client-side SHA-256 `localStorage` response cache (`scan:{key}` and `claim:{key}`) and forces live `/api/*` calls.
- `?debug=1` — Displays a subtle corner indicator showing whether the current scan or claim response was served as `cached` or `live`.

---

## Disclaimer

RM replacement values, eligibility notes, and deadlines generated by Banjir.ai are estimates for guidance and documentation only. Always verify official claim requirements, special perils policy coverage, and submission deadlines directly with your insurer, takaful operator, or local Pejabat Daerah / NADMA office.

---

## License

Released under the [MIT License](LICENSE).
