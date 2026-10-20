# COZYFRESH - Professional Cleaning Services

A modern, performant website for COZYFRESH (formerly Crystal Clean Calgary), a women-owned professional cleaning service in Calgary, Alberta.

## 🌟 Features

- 📅 **Online booking** in five steps: home details, extras, date, contact, review, with a live price estimate
- 🧮 **Transparent pricing** computed on the server in whole cents (GST and an optional travel fee for nearby towns)
- 🗓️ **Capacity-aware calendar**: two bookings a day, admin-marked busy days, 5pm notice cutoff
- ✉️ **Emails** for confirmations, cancellations, next-day reminders and admin notifications (Resend)
- ❌ **Self-service cancellation** with a private link; late cancellations are flagged
- 🔐 **Admin dashboard** to complete or cancel bookings and mark busy days
- 📧 **Contact form** with spam protection
- 📱 Responsive, accessible, SEO-ready (sitemap, robots)

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router, Server Actions) on React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 3, shadcn/ui (Radix) components
- **Database:** Supabase Postgres; booking rules (capacity, final statuses, uniqueness) are enforced in the database
- **Auth:** Auth.js (next-auth v5 beta), single admin login with lockout
- **Email:** Resend, React Email templates
- **Validation:** Zod
- **Testing:** Vitest and Playwright against a local Supabase (see below)
- **Package manager:** pnpm 10
- **Hosting:** Vercel (daily reminder cron in `vercel.json`)

## 📋 Prerequisites

- Node.js 24 (see `engines`)
- pnpm ≥ 10
- Docker, for the local database and the tests

## 🚀 Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Production values live in the Vercel dashboard. Locally, put development values in `.env.development.local` (git-ignored) so `pnpm dev` never touches production data; `pnpm db:start` prints the local Supabase URL and keys.

| Variable                           | Purpose                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`         | Supabase project URL                                                     |
| `SUPABASE_SERVICE_ROLE_KEY`        | Server-side database access (never exposed to the browser)               |
| `RESEND_API_KEY`                   | Sending email                                                            |
| `EMAIL_FROM`                       | Optional sender, defaults to `CozyFresh <noreply@cozyfresh.ca>`          |
| `ADMIN_EMAIL`                      | Where booking, cancellation and contact notifications go                 |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | The admin login                                                          |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL`  | Auth.js session signing and the site URL                                 |
| `CRON_SECRET`                      | Authorises the reminder and keep-alive cron routes (they refuse without) |
| `NEXT_PUBLIC_BASE_URL`             | Used for links in emails                                                 |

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

## 📦 Available Scripts

```bash
pnpm dev          # Development server
pnpm build        # Production build
pnpm start        # Production server
pnpm lint         # ESLint
pnpm format       # Prettier (write)
pnpm format:check # Prettier (check)
pnpm validate     # lint, build, format, tests (used by push:dev)
pnpm test         # Vitest suite (needs pnpm db:start)
pnpm test:e2e     # Playwright journeys
```

## 🚀 Deployment

Vercel deploys from the `prod` branch; `dev` is the working branch. Before a release:

1. Apply any new files in `supabase/migrations/` to the production database (`supabase link`, then `supabase db push --linked`). Migrations that remove columns must wait until the new app is live.
2. Check the production environment variables above, especially `CRON_SECRET` and `ADMIN_EMAIL`.
3. `pnpm push:prod` runs the browser tests, then merges `dev` into `prod` and pushes.

## 📁 Project Structure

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
tests/                  # unit, integration (Vitest) and e2e (Playwright)
docs/                   # Test plan, ADRs
CONTEXT.md              # Domain glossary
```

## 🎨 Design System

### Colors

- **Primary:** Neon Mint (#4ADE80)
- **Accent:** Fresh Yellow (#FFD700)
- **Background:** Dark (#0A0A0A)
- **Surface:** Dark Elevated (#121212)
- **Text:** Light (#F5F5F5)

### Typography

- **Headings:** Playfair Display (serif)
- **Body:** Inter (sans-serif)

### Components

All UI components follow Shadcn UI patterns:

- Buttons, Inputs, Textareas
- Carousel (with Embla)
- Accordion
- Calendar & Date Picker
- Drawer (mobile navigation)

## 📊 Performance

Current Lighthouse scores (production build):

- **Performance:** 88 (mobile), 95+ (desktop)
- **Accessibility:** 100
- **Best Practices:** 100
- **SEO:** 100

## 🔒 Security

- Environment variables never committed to git; production secrets live in the Vercel dashboard
- Customer data is readable only through the server (database policies deny the public key)
- Server-side validation with Zod on every input; rate limits and honeypots on public forms
- Admin login lockout, constant-time secret comparison, fail-closed cron routes

## 📝 License

Private project for COZYFRESH CLEANING CORP.

## 🤝 Contact

- **Email:** madebycozyfresh@gmail.com
- **Phone:** 825-561-2558
- **Website:** https://www.cozyfresh.ca

---

Made with ❤️ by the COZYFRESH team

## 🧪 Testing

Everything runs locally against a throwaway Supabase (Docker) and a fake email service, so no test can touch production data or send real email. `.env.test` holds the local-only settings; a guard refuses to run if they point anywhere else.

```bash
pnpm db:start        # once per session: local Supabase in Docker (needs Docker running)
pnpm test            # unit + database + server-action tests (Vitest)
pnpm test:unit       # just the unit tests, no database needed
pnpm test:e2e        # real-browser journeys (Playwright): builds the app, then drives it
E2E_SKIP_BUILD=1 pnpm test:e2e   # reuse the last build while writing tests
pnpm db:reset        # rebuild the local database from supabase/migrations
```

- `pnpm validate` (used by `push:dev`) runs lint, build, format and `pnpm test`.
- `pnpm push:prod` runs the browser journeys first.
- CI (`.github/workflows/test.yml`) runs both suites on pull requests to `prod`.
- The schema lives only in `supabase/migrations/`; rules like capacity and final booking statuses are enforced there (see `docs/adr/0001-booking-rules-enforced-in-postgres.md`).
- What is covered, and why: `docs/test-plan.md`. Domain vocabulary: `CONTEXT.md`.
