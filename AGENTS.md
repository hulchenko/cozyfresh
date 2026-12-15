# AGENTS.md

COZYFRESH booking site. Next.js 16 (App Router, React Compiler, `cacheComponents`), Supabase Postgres, Auth.js, Resend, Zod, Tailwind 4. Node 24, pnpm 10. Setup and env vars: `README.md`.

## Commands

```bash
pnpm db:start        # local Supabase (Docker); needed by integration and e2e tests
pnpm check           # lint + typecheck + format (pre-push hook)
pnpm verify          # what CI runs
pnpm test:unit       # also test:component: no DB
SKIP_DB=1 pnpm vitest run tests/unit/estimate.test.ts   # one file
pnpm test:e2e tests/e2e/cancel.spec.ts --project=desktop
```

Branch off `dev`, PR into `dev` with a conventional title (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`). `prod` is release-only (`docs/ci-setup.md`).

## Architecture

- Booking flow: `components/booking-form` → `actions/booking.ts` → `lib/booking-lifecycle.ts` (validate, price, check dates, insert, email) → `lib/booking-store.ts`. The store is the only code that touches booking tables. Keep actions thin.
- Booking rules live in Postgres (`supabase/migrations/*_schema.sql`, one complete schema, not a history): one active booking per date, busy days, legal status changes. Violations raise `CF001`–`CF004`; the store wraps them in `StoreError` and the lifecycle maps them to messages. New rule: add it to the schema and map its code.
- RLS is on with no policies. Only the service-role client (`lib/supabase-client.ts`, server only) reads or writes. Rate limits are Postgres functions (`lib/rate-limit.ts`).
- "Today" is the business timezone (`lib/business-calendar.ts`), never the machine's. Tests freeze time with `tests/setup/clock.ts`.
- `src/proxy.ts` guards `/admin/dashboard/*`. Customers use token URLs (`/cancel/[token]`). Cron routes need `CRON_SECRET`.

## Design lint

Colors, fonts, radii and shadows are tokens in `src/app/globals.css`. In `src/app` and `src/components`, lint rejects hex, palette classes, `text-[13px]`, arbitrary values and `style`. Use `src/components/ui` (`Button`, `Field`, `Choice`, `Pill`, `Text`, ...). Emails read colors from `lib/tokens.ts`. Details: `docs/design/`.

## Tests

`tests/{unit,component,integration,e2e}`. Files run serially (shared DB). `tests/setup/guard.ts` refuses non-local Supabase or a non-`re_test_` Resend key. Never lower the coverage thresholds in `vitest.config.ts`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `hulchenko/cozyfresh`, used through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
