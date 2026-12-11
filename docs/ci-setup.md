# CI/CD setup

## How changes flow

1. Branch off `dev`. Open a pull request into `dev`. CI runs.
2. Squash merge when all required checks pass.
3. Run the **Release** workflow (Actions tab). It opens a `dev` → `prod` pull request if `dev` has new commits, then merges it (merge commit) once CI passes.
4. Vercel deploys `prod`. The **Production smoke test** workflow waits for that deploy, then checks the live site.

`prod` accepts no direct pushes.

## Workflows

| File                       | Runs on                         | What it does                                                                                                                       |
| -------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`                   | PRs and pushes to `dev`, `prod` | Lint/types/format, unit + integration tests (also applies and lints the migrations), build, e2e. The `CI passed` job sums them up. |
| `pr-hygiene.yml`           | PRs                             | PR title format, dependency review, workflow lint.                                                                                 |
| `security.yml`             | PRs, pushes, weekly             | CodeQL and secret scan.                                                                                                            |
| `release.yml`              | Manual                          | Opens and auto-merges the `dev` → `prod` PR.                                                                                       |
| `smoke.yml`                | Push to `prod` (a release)      | Waits for the Vercel deploy, then fetches the live homepage.                                                                       |
| `dependabot-automerge.yml` | Dependabot PRs into `dev`       | Turns on auto-merge for minor and patch updates. Major updates wait for a human.                                                   |

## One-time setup in GitHub (manual)

Do these in the repo's **Settings** unless noted.

1. **Make the repo public** (Settings → General → Danger Zone). The history scan found only Supabase's public demo keys in `.env.test`. This is allowed by `.gitleaks.toml`.
2. **Default branch**: Settings → Branches → switch to `dev`.
3. **Merge buttons** (Settings → General → Pull Requests): allow squash merging and merge commits. Turn off rebase merging. Turn on "Automatically delete head branches" and "Allow auto-merge".
4. **Actions permissions** (Settings → Actions → General → Workflow permissions): turn on "Allow GitHub Actions to create and approve pull requests".
5. **Release token**: create a fine-grained personal access token for this repo only, with Contents: read/write, Pull requests: read/write. Save it as the secret `RELEASE_TOKEN` (Settings → Secrets and variables → Actions). A token is needed because PRs opened with the built-in token do not start CI.
6. **Ruleset for `dev`** (Settings → Rules → Rulesets): require a pull request (0 approvals), require status checks `CI passed`, `PR title`, `Dependency review`, `Workflow lint`, `CodeQL`, require branches to be up to date, block force pushes and deletion, allow squash only.
7. **Ruleset for `prod`**: same required checks, but **do not** require branches to be up to date (each release merge commit would make `dev` look behind). Allow merge commits only. No bypass for anyone.
8. **Security** (Settings → Code security): turn on Dependabot alerts, Dependabot security updates, secret scanning and push protection.
9. **Vercel**: set the production branch to `prod`. Keep preview deployments for PRs.
10. **Optional**: after a few clean weeks, add `Secret scan` to the required checks.

## Notes

- `pnpm verify` runs the same steps as CI on your machine.
- `test:unit` sets `SKIP_DB=1` with a shell prefix. It works on macOS and Linux.
