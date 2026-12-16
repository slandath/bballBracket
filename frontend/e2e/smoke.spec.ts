import { expect, test } from '@playwright/test'

test('logged-out homepage offers GitHub login', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /login with github/i })).toBeVisible()
})

test('backend health reports a connected database', async ({ request }) => {
  const response = await request.get('http://localhost:3000/health')
  expect(response.status()).toBe(200)
  const body = await response.json()
  expect(body.status).toBe('ok')
  expect(body.database).toBe('connected')
})
