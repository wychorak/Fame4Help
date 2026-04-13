# AGENTS.md

## Cursor Cloud specific instructions

### Overview
Fame4Help is a Polish-language mobile-first marketplace connecting emerging brands with influencers/content creators. It is a single full-stack TypeScript application (not a monorepo) with `client/`, `server/`, and `shared/` directories, all managed by one root `package.json`.

### Running the dev server
```bash
npm run dev
```
This starts Express + Vite dev middleware on port 5000 (configurable via `PORT` env var). Both the API and the React frontend are served from the same process.

### Required environment variables
The app **requires** Supabase credentials to function:
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anonymous/public key
- `SUPABASE_SECRET_KEY` — Supabase service role (admin) key

Without these, the server boots and serves the frontend, but all API calls involving data will fail.

### Optional environment variables
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` — Stripe payments (gracefully disabled when absent)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Email (falls back to console logging)
- `DATABASE_URL` — Only needed for `npm run db:push` (Drizzle schema push)
- `SESSION_SECRET` — Defaults to `"dev-secret-only"` in dev

### Type checking
```bash
npm run check
```
Note: There are 4 pre-existing TypeScript errors in the codebase (in `CreateOffer.tsx`, `Settings.tsx`, and `storage.ts`). These are not regressions.

### Build
```bash
npm run build
```

### Key caveats
- The Vite config conditionally loads Replit plugins only when `REPL_ID` is set — these are safely skipped in non-Replit environments.
- `nanoid` is used in `server/vite.ts` but is only available as a transitive dependency (via Vite). It is not listed in `package.json` directly.
- The app uses `express-session` with `memorystore` (not a real database session store), so sessions don't persist across server restarts.
- No automated test suite exists in this repository.
