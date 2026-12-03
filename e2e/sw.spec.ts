// Service Worker (D-090): Feste Dateien und Seiten kommen vom Server, nicht die App.
// Ohne abgefangene Anfragen, damit der Service Worker die Seite übernimmt.
import { expect, test } from '@playwright/test'

test('nach dem Neuladen: sitemap.xml, robots.txt und Landingpage statt App', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  for (const [path, text] of [
    ['/sitemap.xml', '<urlset'],
    ['/robots.txt', 'Sitemap:'],
  ] as const) {
    const res = await page.goto(path)
    expect(await res!.text(), path).toContain(text)
  }
  for (const lang of ['de', 'en', 'fr', 'it', 'es', 'nl']) {
    await page.goto(`/${lang}/`)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('body')).not.toContainText('Was brauchst du?')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.langs a[aria-current="page"]')).toHaveText(lang.toUpperCase())
  }
  await page.goto('/datenschutz/')
  await expect(page.locator('h1')).toContainText('Datenschutz')
})
