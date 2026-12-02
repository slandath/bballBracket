# AGENTS.md - bballbracket Codebase Guide

## Project Overview

bballbracket is a pnpm monorepo with Vue 3 frontend (Vite) and Fastify backend.

## Build, Lint, and Type Check Commands

### Root (Monorepo)

```bash
pnpm dev          # Start frontend and backend in parallel
pnpm build        # Build all workspaces
pnpm lint         # Lint all workspaces
pnpm lint:fix     # Fix linting issues
pnpm type-check   # Type check all workspaces
pnpm check        # Run lint + type-check
```

### Frontend (@bballbracket/frontend)

```bash
pnpm --filter @bballbracket/frontend dev        # Dev server (Vite, port 5173)
pnpm --filter @bballbracket/frontend build       # Production build
pnpm --filter @bballbracket/frontend preview    # Preview production build
pnpm --filter @bballbracket/frontend lint        # Lint
pnpm --filter @bballbracket/frontend lint:fix    # Fix lint issues
pnpm --filter @bballbracket/frontend type-check # TypeScript check
```

### Backend (@bballbracket/backend)

```bash
pnpm --filter @bballbracket/backend dev          # Dev server (tsx watch, port 3000)
pnpm --filter @bballbracket/backend build        # Compile TypeScript
pnpm --filter @bballbracket/backend start        # Start production server
pnpm --filter @bballbracket/backend lint         # Lint
pnpm --filter @bballbracket/backend lint:fix      # Fix lint issues
pnpm --filter @bballbracket/backend type-check   # TypeScript check
```

### Database (Backend)

```bash
pnpm --filter @bballbracket/backend db:generate  # Generate Drizzle migrations
pnpm --filter @bballbracket/backend db:migrate   # Run migrations
pnpm --filter @bballbracket/backend db:push       # Push schema to DB
pnpm --filter @bballbracket/backend db:studio     # Open Drizzle Studio
```

### Running Single Tests

**Note:** This project currently has no test suite. To add tests, consider using Vitest.

## Code Style Guidelines

### TypeScript/JavaScript

- **Naming:**
  - Functions/variables: `camelCase` (e.g., `tryAssignNewData`, `createBracket`)
  - Types/interfaces: `PascalCase` (e.g., `BracketInstance`, `Match`)
  - Constants: `SCREAMING_SNAKE_CASE` (e.g., `STORAGE_KEY`)

- **Imports:**
  - Use `import type` for type-only imports
  - Group imports: external libs → internal modules → relative paths

- **Formatting (ESLint + Prettier via @antfu/eslint-config):**
  - 2 spaces indentation
  - Single quotes for strings
  - No semicolons
  - Trailing commas in multi-line objects/arrays
  - Max line length: 100 characters

- **Types:**
  - Enable `strict: true` in TypeScript
  - Explicit return types for exported functions
  - Use interfaces for object shapes
  - Never use `any`

- **Error Handling:**
  - `console.warn` for recoverable issues
  - `console.error` for failures
  - Wrap localStorage operations in try-catch
  - Return early on errors when possible

### Vue 3

- Use `<script setup lang="ts">` (Composition API required)
- Component names: `PascalCase` (e.g., `SelectionTool.vue`)
- Props: define with `interface Props` and `withDefaults`
- Emits: use typed emits with `defineEmits<{ event: [payload] }>()`
- Lifecycle: `onMounted`, `onBeforeUnmount`, etc.

### CSS/SCSS

- CSS custom properties for theming (`:root`)
- BEM-like naming: `.block__element--modifier`
- Use `var()` for CSS variables

### Tanstack Query (Vue Query)

- Use `@tanstack/vue-query` for data fetching
- Configure `VueQueryPlugin` in `main.ts` with `staleTime`, `retry`
- Composables live in `frontend/src/composables/`:
  - Data fetching: `useBrackets()`, `useTemplates()`, `useActiveTemplateOnLogin()`
  - Bracket state: `useBracketStorage()`, `useBracketActions()`, `useSelectionState()`
  - Scoring: `useBracketScore()`, `useEvaluateBracket()`
  - UI concerns: `useAuthRedirect()`, `useToast()`, `useTypedSession()`
- Use toast notifications for global error handling

### Data Types Alignment

- Frontend types: `frontend/src/lib/data/types.ts`
- Backend Zod schemas: `backend/src/types/bracket.schema.ts`
- `Match` interface fields are required with `string | null` for nullable:
  - `id`, `roundIndex`, `order`, `sides`, `matchStatus`, `prediction`, `result`, `isLive` (optional)
- When adding fields, update both frontend types and backend schemas
- JSON templates: use `null` (not empty strings) for nullable fields

## Auth Integration (Better-Auth)

- Mounted at `/api/auth` on Fastify server
- Auth handler uses Fetch `Request` bridge in `backend/src/app.ts`
- `trustedOrigins` must include frontend origin (`FRONTEND_URL`)
- CORS registered before auth handler with `credentials: true`
- Login flow stores redirect in `sessionStorage`, falls back to `redirect` query param
- `UserMenu` in `Header` only shown for authenticated sessions

### Required Environment Variables

- `BETTER_AUTH_URL`, `FRONTEND_URL`, `BETTER_AUTH_SECRET`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- `AUTH_POST_LOGIN_URL`, `AUTH_ERROR_URL`, `CORS_ORIGIN`
- `DATABASE_URL_DEV` (local) / `DATABASE_URL_PROD` (when `NODE_ENV=production`)
- `ADMIN_USER_IDS` (comma-separated local `user.id`s, optional — grants Better Auth plugin permissions; the app guard `getAdminOrThrow` additionally requires `role = 'admin'` on the user row, set via SQL after first sign-in)
- `PORT` (defaults to `3000`), `NODE_ENV` (`production` selects the prod database)

**Never commit secrets from `.env` files.**

## Editor Config

- Node.js: 24.x
- Package manager: pnpm 8.15.9
- ESLint: `@antfu/eslint-config` with Prettier formatters
