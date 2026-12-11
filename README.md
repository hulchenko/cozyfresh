# COZYFRESH cleaning services

The website for COZYFRESH (formerly Crystal Clean Calgary), a women-owned cleaning service in Calgary, Alberta.

## Features

- Online booking in five steps (home details, extras, date, contact, review) with a live price estimate
- Pricing computed on the server in whole cents, including GST and an optional travel fee for nearby towns
- Calendar with a limit of two bookings a day, busy days marked by the admin, and a 5pm notice cutoff
- Emails for confirmations, cancellations, next-day reminders and admin notifications, sent with Resend
- Cancellation by the customer through a private link. Late cancellations are flagged
- Admin dashboard to complete or cancel bookings and mark busy days
- Contact form with spam protection
- Responsive layout, accessibility support, and SEO files (sitemap and robots)

## Tech stack

- Framework: Next.js 16 (App Router, Server Actions) on React 19
- Language: TypeScript 5
- Styling: Tailwind CSS 3 and shadcn/ui (Radix) components
- Database: Supabase Postgres. The database enforces the booking rules for capacity, final statuses and uniqueness
- Auth: Auth.js (next-auth v5 beta) with one admin login and lockout
- Email: Resend with React Email templates
- Validation: Zod
- Testing: Vitest and Playwright against a local Supabase (see Testing)
- Package manager: pnpm 10
- Hosting: Vercel, with a daily reminder cron in `vercel.json`

## Prerequisites

- Node.js 24 (see `engines`)
- pnpm 10 or later
- Docker, for the local database and the tests

## Getting started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Production values live in the Vercel dashboard. Locally, put development values in `.env.development.local`, which git ignores. This way `pnpm dev` never touches production data. `pnpm db:start` prints the local Supabase URL and keys.

| Variable                           | Purpose                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`         | Supabase project URL                                                                |
| `SUPABASE_SERVICE_ROLE_KEY`        | Server-side database access (never exposed to the browser)                          |
| `RESEND_API_KEY`                   | Sending email                                                                       |
| `EMAIL_FROM`                       | Optional sender. Defaults to `CozyFresh <admin@cozyfresh.ca>`                       |
| `ADMIN_EMAIL`                      | Where booking, cancellation and contact notifications go                            |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | The admin login                                                                     |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL`  | Auth.js session signing and the site URL                                            |
| `CRON_SECRET`                      | Authorizes the reminder and keep-alive cron routes. They refuse requests without it |
| `NEXT_PUBLIC_BASE_URL`             | Used for links in emails                                                            |

### 3. Run the development server

```bash
pnpm db:start   # local Supabase (once per session)
pnpm dev
```

Visit http://localhost:3000

### 4. Build for production

```bash
pnpm build
pnpm start
```

## Available scripts

```bash
pnpm dev          # Development server
pnpm build        # Production build
pnpm start        # Production server
pnpm lint         # ESLint
pnpm format       # Prettier (write)
pnpm format:check # Prettier (check)
pnpm typecheck    # TypeScript
pnpm check        # Lint + typecheck + format check (read-only, what the pre-push hook runs)
pnpm verify       # Everything CI runs: check, build, tests, browser journeys
pnpm test         # Vitest suite (needs pnpm db:start)
pnpm test:e2e     # Playwright journeys
```

## Testing

Tests run locally against a throwaway Supabase in Docker and a fake email service. No test can touch production data or send real email. `.env.test` holds the local-only settings. A guard refuses to run if they point anywhere else.

```bash
pnpm db:start        # Once per session: local Supabase in Docker (needs Docker running)
pnpm test            # Unit, database and server-action tests (Vitest)
pnpm test:unit       # Unit tests only, no database needed
pnpm test:e2e        # Real-browser journeys (Playwright). Builds the app, then runs it
E2E_SKIP_BUILD=1 pnpm test:e2e   # reuse the last build while writing tests
pnpm db:reset        # Rebuild the local database from supabase/migrations
```

- `pnpm check` runs before every push (git hook in `.githooks/`). `pnpm verify` runs the full pipeline locally.
- CI (`.github/workflows/ci.yml`) runs on every pull request to `dev` and `prod`. See `docs/ci-setup.md`.
- The schema lives only in `supabase/migrations/`. The database enforces rules such as capacity and final booking statuses (see `docs/adr/0001-booking-rules-enforced-in-postgres.md`).
- `docs/test-plan.md` lists what the tests cover and why. `CONTEXT.md` defines the domain vocabulary.

## Deployment

Vercel deploys from the `prod` branch. `dev` is the working branch. Before a release:

1. Apply any new files in `supabase/migrations/` to the production database (`supabase link`, then `supabase db push --linked`). Migrations that remove columns must wait until the new app is live.
2. Check the production environment variables above, especially `CRON_SECRET` and `ADMIN_EMAIL`.
3. Run the **Release** workflow in GitHub Actions. It opens a `dev` → `prod` pull request and merges it when CI passes. Nobody pushes to `prod` directly.

## Project structure

```
src/
├── app/                # Routes: pages, admin, cancel/thank-you (token links), api/cron, auth
├── actions/            # Server Actions: booking, cancel, contact, admin
├── components/         # admin, booking (wizard), landing, layout, sections, ui, icons
├── emails/             # React Email templates
├── hooks/              # Booking form state
├── lib/                # Pricing, validation, booking rules and service, auth, email, rate limits
└── types/              # Shared types
supabase/migrations/    # The database schema (single source of truth)
tests/                  # Unit and integration (Vitest), and end-to-end (Playwright)
docs/                   # Test plan, ADRs
CONTEXT.md              # Domain glossary
```

## Design system

### Colors

- Primary: Neon Mint (#4ADE80)
- Accent: Fresh Yellow (#FFD700)
- Background: Dark (#0A0A0A)
- Surface: Dark Elevated (#121212)
- Text: Light (#F5F5F5)

### Typography

- Headings: Playfair Display (serif)
- Body: Inter (sans-serif)

### Components

UI components follow shadcn/ui patterns:

- Buttons, Inputs, Textareas
- Carousel (with Embla)
- Accordion
- Calendar & Date Picker
- Drawer (mobile navigation)

## Performance

Lighthouse scores for the production build:

- Performance: 88 on mobile, 95 or more on desktop
- Accessibility: 100
- Best Practices: 100
- SEO: 100

## Security

- Environment variables are never committed to git. Production secrets live in the Vercel dashboard
- Customer data is readable only through the server. Database policies deny the public key
- Zod validates every input on the server. Public forms have rate limits and honeypots
- The admin login locks out after repeated failures. Secrets are compared in constant time. Cron routes refuse requests when the secret is missing

## License

Private project for COZYFRESH CLEANING CORP.

## Contact

- Email: madebycozyfresh@gmail.com
- Phone: 825-561-2558
- Website: https://www.cozyfresh.ca
