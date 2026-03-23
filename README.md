# ShowUp

ShowUp is an AI no-show reduction SaaS for coaches, salons, trainers, and therapists.

## Features
- Multi-channel reminder sequences (SMS/email/voice)
- Risk scoring for clients from show-rate
- Auto-fill opportunities from waitlist after cancellations
- Dashboard with appointment timeline and upcoming reminders
- Full clients + client detail management
- Appointments with week/list view and status updates
- Sequence builder with variable templates
- Analytics with charts (show-rate trend, no-shows/day, top no-show clients)
- Settings (business profile, timezone, Stripe key status)

## Tech
React + TypeScript + Vite + TailwindCSS (@tailwindcss/vite) + Supabase + React Query + Sonner + Recharts.

## Setup
1. Install deps
   ```bash
   npm install
   ```
2. Copy env file
   ```bash
   cp .env.example .env
   ```
3. Set env values for Supabase + Stripe.
4. Run dev server
   ```bash
   npm run dev
   ```

## Supabase
- SQL migration: `supabase/migrations/001_initial.sql`
- Includes schema, RLS policies, and auto-create business trigger on user signup.

## Build
```bash
npx vite build
```

## Deploy
- Recommended: Vercel for frontend
- Set all `VITE_*` env vars in deployment environment
- Run Supabase migration in your project SQL editor or migration pipeline
