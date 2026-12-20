# Job Search Dashboard

A small dashboard for my job search. An n8n pipeline scrapes and scores job postings and writes them
to a Google Sheet; I track my applications in the same sheet. This app reads the sheet and shows:

- **Job feed:** scored postings, breakdown by role archetype, filterable table with the pipeline's reasoning.
- **Tracker:** applications per week, response and interview rates, results by resume version, follow-ups due.

```
n8n (scrape → score → dedupe) ──▶ Google Sheets ──▶ Next.js on Vercel
```

Anonymous visitors see **fictional demo data**. Signing in with an allow-listed Google account shows
the live sheet. The sheet is read server-side with a read-only service account; nothing is written back.

**Stack:** Next.js 16 (App Router, Cache Components), Tailwind CSS v4, Recharts, Auth.js v5,
Google Sheets API.

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev
```

Without any env vars the app runs in demo mode.

### 1. Service account (reads the sheet)

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable the **Google Sheets API**.
2. IAM & Admin → Service Accounts → create one (no roles needed) → Keys → Add key → JSON.
3. From the JSON, set `GOOGLE_SERVICE_ACCOUNT_EMAIL` (`client_email`) and `GOOGLE_PRIVATE_KEY` (`private_key`, in quotes, keeping the `\n`).
4. Share the Google Sheet with the service account email as **Viewer**.
5. Set `GOOGLE_SHEET_ID` to the ID in the sheet URL (`/spreadsheets/d/<ID>/edit`).

The sheet needs a `Feed` and a `Tracker` tab with headers in row 1. Columns are matched by header
name (case-insensitive), so order doesn't matter. Override the ranges with `FEED_RANGE` / `TRACKER_RANGE`.

### 2. Google sign-in (owner login)

1. APIs & Services → OAuth consent screen: configure it (External, testing mode is fine; add yourself as a test user).
2. Credentials → Create OAuth client ID → **Web application**, with authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-app>.vercel.app/api/auth/callback/google`
3. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
4. Run `npx auth secret` to generate `AUTH_SECRET`.
5. Set `ALLOWED_EMAILS` to a comma-separated list of accounts allowed to see live data.
   Any other account is refused at sign-in.

## Deploy to Vercel

1. Push the repo to GitHub.
2. In Vercel, import the repository (framework preset: Next.js).
3. Add every variable from `.env.example` under Project → Settings → Environment Variables.
4. Deploy, then add the production callback URL to the OAuth client if you haven't yet.

Sheet data is cached for a few minutes, so edits show up shortly after, not instantly.
