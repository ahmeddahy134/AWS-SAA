# AWS Exam Prep Platform — SAA-C03, DVA-C02, SOA-C03, AIF-C01 (Static, No Database)

A complete, single-project Next.js 14 app that deploys to Vercel with **zero external dependencies** — no database, no separate backend, no environment variables to configure. Every page is statically pre-rendered; all app state (exam progress, bookmarks, analytics, imported questions) lives in the browser's `localStorage`.

**→ See `DEPLOY_VERCEL.md` for deploy steps (it's just: push to GitHub, import into Vercel, done).**

## Question banks

Switch exams from the sidebar. Bundled banks (all in `data/`, loaded at build time):

| Exam | File | Notes |
|---|---|---|
| SAA-C03 | `questions-pdf.json` | Solutions Architect Associate |
| DVA-C02 | `dva-c02-questions.json` | Developer Associate |
| SOA-C03 | `soa-c03-questions.json` | CloudOps Engineer Associate |
| **AIF-C01** | `aif-c01-questions.json` | **AI Practitioner — 420 questions** (65-question exams, 90 min, 70% pass mark) |

**AIF-C01 import notes:** extracted from a 452-question solved PDF. 32 HOTSPOT/drag-and-drop items were left out because they cannot be graded as multiple choice. Answers are the ones highlighted in the source (community-voted); the source has no written explanations, so each question links to its discussion page. Topics are assigned to the five official AIF-C01 domains by keyword rules. Per-exam time limit and pass mark live in `lib/exams.ts`.

`data/sample-questions.json` is an unused 20-question original demo set kept for reference.

## How data persistence works without a database

| Data | Where it lives |
|---|---|
| The question banks | `data/*.json`, bundled into the app at build time |
| Anything you import via `/import` | Browser `localStorage`, merged with the bundled set at runtime |
| Exam sessions, answers, scores | Browser `localStorage` |
| Bookmarks (favorites / review-later) | Browser `localStorage` |
| Analytics (accuracy, weak topics, etc.) | Computed on the fly from the session history in `localStorage` |

This means: no sign-up, no server costs beyond static hosting, and it deploys anywhere that serves a Next.js app (Vercel, Netlify, etc.) — but progress is per-browser, per-device, with nothing syncing across them. If you outgrow that later, this is a one-directional door I can help you walk back through (add Postgres + auth) without rewriting the UI.

## Features

- **Exam Mode** — 65-question timed simulations, question palette, flag-for-review, keyboard shortcuts (A–D select, arrows navigate, F flags), fullscreen, submit confirmation, full score/pass-fail/topic-breakdown review.
- **Practice Mode** — instant right/wrong feedback, explanations, "why the other choices are wrong," exam tips, memory tricks.
- **Study Mode** — untimed, expandable browse-by-topic view.
- **Analytics Dashboard** — accuracy, average score, score-over-time chart, weakest/strongest topics, most-missed AWS services.
- **Search & Filters**, **Bookmarks** (favorites / review-later / auto-populated incorrect list, CSV/JSON export), **Random Exam Generator**.
- **Import Questions** (`/import`) — client-side JSON importer; normalizes questions, auto-detects AWS services/topics, generates placeholder explanations for anything missing one — all in-browser, nothing uploaded to a server.

## Tech stack

- **Framework:** Next.js 14 (App Router), statically pre-rendered
- **Language:** TypeScript throughout
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide
- **Persistence:** browser `localStorage` (no ORM, no database)

## Project structure

```
aws-saa-vercel/
├── app/
│   ├── dashboard/ exam/ practice/ study/ search/ bookmarks/ import/   # pages
│   ├── layout.tsx, page.tsx, providers.tsx, globals.css
├── components/                # QuestionCard, Timer, QuestionPalette, ScoreSummary, Sidebar, StatCard
├── lib/
│   ├── questions.ts            # loads the bundled JSON + any imported questions, search/filter helpers
│   ├── store.ts                # all persistence: sessions, bookmarks, analytics — via localStorage
│   └── services/parser.ts      # generic question normalization logic (runs client-side)
├── data/*.json                 # question banks, bundled at build time
│   lib/exams.ts                # per-exam time limit + pass mark
└── DEPLOY_VERCEL.md
```

## Local development

```bash
npm install
npm run dev   # http://localhost:3000
```

No `.env` file, no database setup.

## Deploying

**See `DEPLOY_VERCEL.md`.** Short version: push to GitHub, import into Vercel, click Deploy.

## Extending

- **Cross-device sync / accounts:** would require adding a real database and auth back in — the `lib/store.ts` functions are written as a self-contained module specifically so they could be swapped for API calls to a backend later without touching the page components.
- **Richer auto-generated explanations:** `lib/services/parser.ts`'s placeholder generators are template-based by design (no bundled AI call) — wire in your own LLM call there for AI-generated explanations on imported content that lacks one.
