import process from 'node:process'
import { defineConfig } from '@playwright/test'

const backendEnv = {
  PORT: '3000',
  CORS_ORIGIN: 'http://localhost:5173',
  FRONTEND_URL: 'http://localhost:5173',
  DATABASE_URL_DEV: process.env.DATABASE_URL_DEV ?? 'postgresql://postgres:postgres@localhost:5432/bracketry_test',
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? 'test-secret-0123456789abcdef0123456789',
  BETTER_AUTH_URL: 'http://localhost:3000',
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ?? 'test-client-id',
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ?? 'test-client-secret',
  AUTH_POST_LOGIN_URL: 'http://localhost:3000/',
  AUTH_ERROR_URL: 'http://localhost:5173/error',
}

export default defineConfig({
  testDir: './e2e',
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:5173',
  },
  webServer: [
    {
      command: 'pnpm --filter @bballbracket/backend dev',
      url: 'http://localhost:3000/health',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      env: backendEnv,
    },
    {
      command: 'pnpm --filter @bballbracket/frontend dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
})
