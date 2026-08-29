# AWS SAA-C03 Exam Prep Platform (Static, No Database)

A complete, single-project Next.js 14 app that deploys to Vercel with **zero external dependencies** — no database, no separate backend, no environment variables to configure. Every page is statically pre-rendered; all app state (exam progress, bookmarks, analytics, imported questions) lives in the browser's `localStorage`.

**→ See `DEPLOY_VERCEL.md` for deploy steps (it's just: push to GitHub, import into Vercel, done).**

## ⚠️ About the bundled question content

`data/sample-questions.json` contains **20 original practice questions written from scratch** for this project — not extracted from any exam dump, braindump, or third-party question bank. They demonstrate the full app end-to-end. This is a demo-sized set, not a full study bank — use the in-app **Import Questions** page to add your own legitimately-created or properly-licensed questions.

## How data persistence works without a database

| Data | Where it lives |
|---|---|
| The question bank | `data/sample-questions.json`, bundled into the app at build time |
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
├── data/sample-questions.json  # original 20-question starter bank, bundled at build time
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
