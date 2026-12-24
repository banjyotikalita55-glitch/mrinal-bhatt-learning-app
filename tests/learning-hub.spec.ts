import { test, expect } from '@playwright/test'

test('browses and opens a study resource', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Good morning, Student')).toBeVisible()
  await expect(page.getByRole('link', { name: /Mrinal ভট্ট/ })).toBeVisible()

  await page.getByRole('button', { name: /Resources/ }).click()
  await page.getByRole('button', { name: /PYQ/ }).click()
  await expect(page.getByText('JEE Main · Mathematics 2024')).toBeVisible()
  await page.getByRole('button', { name: /Open resource/ }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByText('Resource preview')).toBeVisible()
})

test('selects a senior class stream and completes a quiz', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('MY CLASS').selectOption('Class 12')
  await expect(page.getByLabel('YOUR STREAM')).toBeVisible()
  await page.getByLabel('YOUR STREAM').selectOption('Science · PCB')

  await page.getByRole('button', { name: /Practice/ }).click()
  await page.getByRole('button', { name: /Start a quick quiz/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: /Mitochondrion/ }).click()
  await page.getByRole('button', { name: /Next question/ }).click()
  await page.getByRole('button', { name: /Newton/ }).click()
  await page.getByRole('button', { name: /Next question/ }).click()
  await page.getByRole('button', { name: /Carbon dioxide/ }).click()
  await page.getByRole('button', { name: /See result/ }).click()
  await expect(page.getByText('Practice & prepare')).toBeVisible()
  await expect(page.getByText('You got 3 out of 3 questions right.')).toBeVisible()
})

test('answers a doubt with the study buddy', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /AI tutor/ }).click()
  await page.getByPlaceholder(/Explain Newton’s second law/).fill('Explain Newton’s second law')
  await page.getByRole('button', { name: 'Send question' }).click()
  await expect(page.getByText(/F = ma/)).toBeVisible()
})

test('exposes an installable app manifest and official resource links', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest')
  const manifest = await page.evaluate(async () => {
    const response = await fetch('/manifest.webmanifest')
    return response.json()
  })
  expect(manifest.name).toContain('Mrinal')
  expect(manifest.icons.some((icon: { sizes: string }) => icon.sizes === '192x192')).toBe(true)
  expect(manifest.icons.some((icon: { sizes: string; type: string }) => icon.sizes === '512x512' && icon.type === 'image/png')).toBe(true)

  await page.getByRole('button', { name: /Resources/ }).click()
  const sourceLinks = page.locator('.source-card a')
  const sourceHrefs = await sourceLinks.evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  expect(sourceHrefs).toContain('https://ncert.nic.in/textbook.php')
  expect(sourceHrefs).toContain('https://www.khanacademy.org/')
  expect(sourceHrefs).toContain('https://jeemain.nta.nic.in/')
  expect(sourceHrefs).toContain('https://neet.nta.nic.in/')
  expect(sourceHrefs).toContain('https://cuet.nta.nic.in/')
  await expect(sourceLinks.first()).toHaveAttribute('target', '_blank')
  await page.waitForFunction(() => navigator.serviceWorker.getRegistration().then((registration) => Boolean(registration?.active)))
})
