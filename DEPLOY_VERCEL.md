# Deploying to Vercel (no database)

This app is a fully static/client-side Next.js app. There is no backend, no API routes, and no database — every page pre-renders as static content, and all app state (exam progress, bookmarks, analytics, any questions you import) lives in **your browser's localStorage**.

That means deployment is as simple as it gets:

## 1. Push to GitHub

```bash
cd aws-saa-vercel
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

## 2. Import into Vercel

1. Go to https://vercel.com/new
2. Select your repo
3. Vercel auto-detects **Next.js** — leave every setting default
4. Click **Deploy**

That's it. No environment variables, no storage tab, no database provisioning — the build has nothing external to connect to.

## 3. Verify

Visit your deployment URL and try **Practice Mode** or **Exam Mode** — you should see questions immediately (they're bundled into the app at build time, not fetched from anywhere).

## Important: what "no database" means for your data

- Exam history, scores, bookmarks, and analytics are stored in **localStorage**, scoped to one browser on one device.
- Clearing browser data / using a different browser / a different device = a fresh, empty progress history. There's no account system and nothing syncs across devices.
- This is by design, per your request to avoid a database entirely. If you later want progress to follow you across devices, that requires adding a database and auth back in — ask and I can wire that back up (e.g. Vercel Postgres + a simple auth layer) without disrupting the rest of the app.

## Adding your own questions

Go to **Import Questions** in the app's sidebar (`/import`) and upload a JSON file — parsing and storage happen entirely in the browser via `localStorage`. See `lib/services/parser.ts` for the expected JSON shape. Imported questions persist in that browser until cleared (there's a "Clear imported questions" button on the same page).

To ship a larger *default* question bank to everyone (not just your own browser), instead add or edit a JSON file in `data/` (and register it in `lib/questions.ts`) and redeploy — that file is bundled into the app at build time and is what every visitor sees by default.

## Local development

```bash
npm install
npm run dev   # http://localhost:3000
```

No `.env` file needed.
