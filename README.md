# COZYFRESH cleaning services

Website for COZYFRESH, a women-owned cleaning service in Calgary, Alberta. Online booking, admin dashboard, and email notifications.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind + shadcn/ui, Supabase Postgres, Auth.js, Resend, Zod, Vitest + Playwright, pnpm 10, Vercel.

## Setup

Needs Node.js 24, pnpm 10+, and Docker.

```bash
pnpm install
pnpm db:start   # local Supabase (once per session). Prints the local URL and keys
pnpm dev        # http://localhost:3000
```

Put development values in `.env.development.local` (git ignores it). Production values live in the Vercel dashboard.

| Variable                           | Purpose                                                      |
| ---------------------------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`         | Supabase project URL                                         |
| `SUPABASE_SERVICE_ROLE_KEY`        | Server-side database access                                  |
| `RESEND_API_KEY`                   | Sending email                                                |
| `EMAIL_FROM`                       | Optional sender                                              |
| `ADMIN_EMAIL`                      | Where notifications go                                       |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Admin login                                                  |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL`  | Session signing and site URL                                 |
| `CRON_SECRET`                      | Authorizes the cron routes (they refuse requests without it) |
| `NEXT_PUBLIC_BASE_URL`             | Links in emails                                              |

## Scripts

```bash
pnpm check        # Lint (incl. design tokens) + typecheck + format check (pre-push hook)
pnpm verify       # Everything CI runs
pnpm test         # Vitest (needs pnpm db:start)
pnpm test:unit    # Unit tests only, no database
pnpm test:e2e     # Playwright journeys
pnpm db:reset     # Rebuild the local database from supabase/migrations
```

Tests run against a local Supabase and a fake email service. They never touch production.

## Deployment

Vercel deploys from `prod`. `dev` is the working branch. To release:

1. Apply new files in `supabase/migrations/` to production (`supabase link`, then `supabase db push --linked`). Migrations that remove columns must wait until the new app is live.
2. Check production env vars, especially `CRON_SECRET` and `ADMIN_EMAIL`.
3. Run the **Release** workflow in GitHub Actions. It opens a `dev` → `prod` PR and merges it when CI passes.

## Docs

- `CONTEXT.md`: domain vocabulary
- `docs/adr/`: decisions (booking rules are enforced in Postgres)
- `docs/test-plan.md`: test coverage
- `docs/ci-setup.md`: CI

## License

Private project for COZYFRESH CLEANING CORP.
