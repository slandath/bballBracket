# Alchemy Adoption — bballbracket (Draft)

Status: Draft — not accepted as Final. No implementation authorized by this doc.

## 1. Goal
Prove Alchemy makes Railway deploys boring for bballbracket on a scratch branch.
Spike value = infrastructure as code + ease of deployment, with minimal Effect to run Alchemy properly.

Prod stays on Railway. Spike also answers whether Alchemy abstractions make a second cloud easy.

## 2. Non-goals
- No prod migration in the spike.
- No backend rewrite in Effect.
- No per-PR DB automation in the spike.
- No real GitHub OAuth in previews.

## 3. Target
Repo: `repos/bballbracket` — Fastify 5 backend serving built Vue 3 `frontend/dist/`, Postgres + Drizzle, Better Auth GitHub OAuth, Node 24 + pnpm.

## 4. Decisions (locked in grill)
1. Mode: time-boxed spike on scratch branch. Spec also maps full prod path.
2. Cloud: Railway stays. Explore second-cloud abstraction only as a note/probe, no traffic switch.
3. First scope: wrap-first. One `alchemy.run.ts` Stack owning the existing Railway service + env wiring. No Drizzle migration change.
4. Preview DB: one shared disposable dev DB URL injected per preview. No per-PR Neon branching in spike.
5. Preview auth: demo / logged-out mode. No real GitHub OAuth callback churn in spike.
6. Effect: minimal. `alchemy.run.ts` Stack file only. `backend/src` stays imperative Fastify.
7. First pain to kill: env + DB + auth wiring (`PORT`, `CORS_ORIGIN`, `FRONTEND_URL`, `DATABASE_URL_DEV` vs `DATABASE_URL_PROD`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `AUTH_POST_LOGIN_URL`, `AUTH_ERROR_URL`, `ADMIN_USER_IDS`, `NODE_ENV`).

## 5. Artifact boundary
In scope: this spec, one scratch branch, one `alchemy.run.ts`, demo-auth gate for previews, Railway preview via Alchemy.
Out of scope: prod cutover, backend Effect rewrite, per-PR DB provisioning, real OAuth per preview, CI changes, second-cloud production deploy. Later stages need their own interview.

## 6. Done means (spike)
- [ ] `alchemy.run.ts` declares Railway service + all env vars + DB URL selection as typed resources.
- [ ] `alchemy dev` boots the stack locally.
- [ ] One Railway preview deploys via `alchemy deploy` from scratch branch with shared dev DB + demo auth.
- [ ] Spec updated with what a second cloud would take.
- [ ] Prod untouched. `backend/src` untouched except demo-auth gate.

Suggested timebox: 2 days. Overrun = stop and decide go/no-go.

## 7. Prod path (spec only, not built in spike)
1. Promote wrapped Railway service + env set to prod stack with `DATABASE_URL_PROD` + real `BETTER_AUTH_*`.
2. Re-introduce real GitHub OAuth with fixed prod callback URL.
3. Decide preview DB strategy: shared dev DB vs Neon branch per preview.
4. Decide second cloud: keep Railway-only, or add static-frontend / Neon / Cloudflare target behind the same Stack interface.
5. Add CI preview job only after manual preview proves stable.

## 8. Portability probe
Question: do Alchemy resources let the same Stack describe Railway today and another cloud tomorrow without rewriting app code?
Spike output: short note naming the second target considered, which resources map 1:1, and where Fastify-long-lived vs Workers-serverless forces a port.

## 9. Constraints
- Railway deploys stay.
- Minimal Effect to use Alchemy correctly.
- Prod DB and prod OAuth untouched.
- No `backend/src` Effect refactor.

## 10. Risks
- Alchemy v2 beta: breaking changes, heavy install pulling provider SDKs.
- Fastify long-lived server does not map 1:1 to Workers/Lambda — second-cloud probe may find friction.
- Per-service provider coverage for Postgres/Neon/hosting unverified — check docs before prod plan.
- Effect learning curve if scope creeps beyond Stack file.

## 11. Validation
Pass = preview URL loads, health check passes against shared dev DB, demo bracket flow works without auth, `alchemy destroy` or branch delete cleans up preview, prod never touched.

## 12. Unresolved
- Exact second-cloud candidate for the probe (Neon branch vs static host vs Cloudflare).
- Stable preview URL vs dynamic URL for OAuth allow-list in prod path.
- Confirm 2-day timebox.
- Accept this doc as Final (requires explicit user acceptance).
