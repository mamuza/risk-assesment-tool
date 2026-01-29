# Risk Assessment Tool

A single-purpose web tool that collects 4–5 user inputs (sliders and button selections), shows an instant grade (A–F) and estimated revenue-at-risk range, and optionally sends a 1-page snapshot report by email. All submissions are stored in Supabase.

**Tech stack:** Next.js (React), Tailwind CSS, Supabase, Mailgun (optional).

## Features

- Single-page, mobile-responsive UI
- Live scoring: grade (A–F) and revenue-at-risk range update as you change inputs
- 5 inputs: 3 sliders (compliance readiness, data security level, staff training level) + 2 button groups (audit frequency, documentation maturity)
- Optional email for a 1-page snapshot report (Mailgun)
- All submissions persisted in Supabase

## Scoring logic

**Location:** `lib/scoring.ts`

- **Score (0–100):**  
  - Sliders (compliance, data security, staff training): each 0–100, together contribute up to 60 points (20 points per slider, scaled).  
  - Audit frequency: quarterly = 20, semi-annual = 15, annual = 8, none = 0.  
  - Documentation maturity: certified = 20, comprehensive = 15, partial = 8, minimal = 0.
- **Grade:** A (90+), B (80–89), C (70–79), D (60–69), F (&lt;60).
- **Revenue-at-risk:** Linear function of score; at score 0 the range is $50k–$500k; at score 100 it goes to $0. Constants `BASE_LOW` and `BASE_HIGH` in `lib/scoring.ts` can be tuned to match your model.

## Environment setup

1. Copy `.env.example` to `.env.local`.
2. **Supabase (required):**
   - Create a project at [supabase.com](https://supabase.com).
   - Set `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Run the migration in `supabase/migrations/001_submissions.sql` in the Supabase SQL editor (or use Supabase CLI) to create the `submissions` table and RLS policies.
3. **Mailgun (optional):**
   - Set `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, and `MAILGUN_FROM` to enable the snapshot report email. If omitted, submissions still save and the app works without email.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `app/page.tsx` – Single-page UI (inputs, live results, email, submit).
- `app/api/submit/route.ts` – Saves to Supabase and optionally triggers report email.
- `app/api/send-report/route.ts` – Standalone endpoint to send report email (uses `lib/mailgun.ts`).
- `lib/scoring.ts` – **Scoring logic:** `computeScore`, `scoreToGrade`, `revenueAtRisk`, `runScoring`.
- `lib/supabase-server.ts` – Server-side Supabase client for API routes.
- `lib/mailgun.ts` – Mailgun send helper for the snapshot report.
- `supabase/migrations/001_submissions.sql` – Table and RLS for submissions.

## Build

```bash
npm run build
npm start
```

## License

Private / internal use.
