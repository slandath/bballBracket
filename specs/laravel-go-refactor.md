# Laravel Go Refactor — bballBracket

**Status:** Abandoned (2026-12-03) — superseded by the Knockout ground-up rebuild; bballBracket stays as-is, no conversion.
**Date started:** 2026-12-03

## Goal

Replace the bballBracket Node backend (Fastify + Drizzle + Postgres, Better Auth GitHub) with a
Laravel Go application in a new repository: server-rendered pages plus the existing Bracketry picker
as an interactive island, GitHub + Discord login, admin-gated templates/results, fresh database with
seeded templates — deployed on Railway and switched over between seasons. Reference code:
`backend/src/{app.ts,routes/brackets.ts,routes/templates.ts,routes/results.ts,db/schema.ts,utils/auth.ts}`,
`frontend/src/{api.ts,components/SelectionTool.vue,composables/useSelectionState.ts,lib/}`.

## Non-goals

- No Inertia, React, or full-SPA frontend (picker island only; a wider rewrite, if ever, is a later spec).
- No data import — fresh database by decision.
- No zero-downtime cutover; a simple traffic switch is accepted.
- No change to bracket rules/scoring semantics.

## Settled decisions

1. **Spec location:** `specs/laravel-go-refactor.md`, matching the mtgPrice convention.
2. **Frontend:** hybrid — server-rendered Laravel pages for login, admin, lists, public views; the
   Bracketry picker stays an interactive client-side island on the JSON API. Keep the picker core
   (`SelectionTool`, selection composables, `lib/` scoring); drop the SPA shell and PrimeVue outside
   the island. Frontend assessment: ~3,000 lines, clean and typed, worth keeping in part; single
   existing test file, zero backend tests.
3. **Auth:** GitHub via `auth/social` + custom Discord login, shared implementation with the mtgPrice
   port — one auth stack across both apps.
4. **Data:** fresh start — no import. Re-seed tournament templates (blank template JSON exists at
   `frontend/src/2025-tournament-blank.json`).
5. **Scope:** everything through live deploy on Railway — port, migrations + seeding, deployment,
   traffic switch, rollback. No follow-on deploy spec.
6. **Admin:** Laravel authorization (abilities/policies, admin-everything wrapper, banned-user denial)
   with `role`/`banned` columns in the fresh schema. Admin template/results routes stay gated; admin
   screens become server-rendered pages.
7. **Location:** new repository from the `laravel/go` skeleton; bballBracket repo stays as reference
   and rollback artifact.
8. **Verification:** Go test suite via framework test client (brackets CRUD, templates, results, auth +
   admin gating, public vs private) + seeded-template smoke run. No manual-only sign-off.

## Constraints

- Go 1.27+, Node 22.18+, Postgres (framework floor). No queue worker or scheduler needed — results
  are admin-entered, nothing is scraped or periodic (unlike mtgPrice).
- Framework is pre-release: `go.mod` still carries `replace => ../go-framework`. Until a tagged release,
  the Railway Dockerfile must vendor/copy the framework — same handling as the mtgPrice port.
- `SERVER_HOST=0.0.0.0` with `SERVER_PORT` mapped from Railway's `PORT`; `/up` health check;
  `./app migrate --force` in the deploy sequence.
- The picker island speaks JSON: the Laravel app must serve the same bracket/template/results shapes
  the island expects (or the island is adapted — implementation choice, covered by tests).

## Risks

- **Framework churn:** pre-release APIs may shift under the port. Mitigation: pin revisions, keep the
  framework surface small, share auth code with the mtgPrice port.
- **Picker/API contract drift:** the kept Vue island talking to rewritten endpoints is the most
  likely silent break. Mitigation: test-client tests pin the JSON shapes the island consumes.
- **PrimeVue removal:** dropping it outside the island means restyling server-rendered pages.
  Mitigation: pages get framework-default styling; no visual parity requirement with the SPA shell.
- **Season timing:** a mid-tournament switch risks confusing users. Mitigation: cut over between
  seasons on a fresh database.

## Done means

- [ ] New repo builds to one binary (`npm run build` + `go build`) with `public/` + `storage/` alongside.
- [ ] Feature parity: per-user brackets, public flag, templates, admin results entry/download, GitHub +
  Discord login, admin roles/bans — all covered by Go tests.
- [ ] Picker island works against the new API (seeded template, full pick-and-save flow).
- [ ] Railway deployment live: web service, Postgres, `/up` health check, secrets set.
- [ ] Traffic switched between seasons; old service kept intact until the new one is confirmed.
- [ ] Old repo untouched and re-switchable as rollback.

## Deferred details (implementation may choose)

- Exact JSON shapes vs island adaptation (pinned by tests either way).
- Worker/service topology on Railway (single service expected — no queues).
- Seeding source for templates (blank JSON and/or prior-season data re-entered).
- Admin pages' exact routes and styling.

## Framework findings (verified against go-framework docs, shared with mtgPrice spec)

- `auth/social` supports GitHub (+ Google, Microsoft); anything else 404s → Discord is custom OAuth2.
- Sessions, encrypted cookies, CSRF, validation, `/up` health route are primitives.
- Authorization = abilities/policies with `auth.Allow`/`auth.Deny`, admin-everything wrapper pattern.
