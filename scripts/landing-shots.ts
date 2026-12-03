// Erzeugt public/landing/<de|en|fr|it|es>-<1|2|3>.webp aus Beispieldaten (R-001):
// 1 = Liste „Barcelona“ (Spanisch: „Roma“) im Laden, 2 = Vorschläge beim Tippen, 3 = Karte „Dem Personal zeigen“.
import { test } from '@playwright/test'

const LIST = '11111111-2222-3333-4444-555555555555'
// Reise: Barcelona (Mercadona); für Spanisch nach Rom (Conad), sonst gäbe es nichts zu übersetzen
const BARCELONA = { list: 'Barcelona', country: 'ES', iso: 'es', lat: 41.39, lon: 2.17, shop: 'Mercadona' }
const ROMA = { list: 'Roma', country: 'IT', iso: 'it', lat: 41.9, lon: 12.5, shop: 'Conad' }
type Cfg = { profile: { name: string; lang: string }; trip: typeof BARCELONA; typing: string; staff: RegExp; items: (readonly [string | null, string, string])[] }
const SHOTS: Record<string, Cfg> = {
  de: { profile: { name: 'Tobias', lang: 'de' }, trip: BARCELONA, typing: 'Ra', staff: /Personal/, items: [['500 g', 'Tomaten', 'tomaten'], [null, 'Brot', 'brot'], ['2', 'Milch', 'milch'], ['6', 'Eier', 'eier'], [null, 'Olivenöl', 'olivenoel'], [null, 'Himbeeren tiefgekühlt', 'himbeeren'], [null, 'Wasser', 'wasser']] },
  en: { profile: { name: 'Tobias', lang: 'en' }, trip: BARCELONA, typing: 'Cre', staff: /staff/, items: [['500 g', 'Tomatoes', 'tomaten'], [null, 'Bread', 'brot'], ['2', 'Milk', 'milch'], ['6', 'Eggs', 'eier'], [null, 'Olive oil', 'olivenoel'], [null, 'Frozen raspberries', 'himbeeren'], [null, 'Water', 'wasser']] },
  fr: { profile: { name: 'Claire', lang: 'fr' }, trip: BARCELONA, typing: 'Cr', staff: /personnel/, items: [['500 g', 'Tomates', 'tomaten'], [null, 'Pain', 'brot'], ['2', 'Lait', 'milch'], ['6', 'Œufs', 'eier'], [null, 'Huile d’olive', 'olivenoel'], [null, 'Framboises surgelées', 'himbeeren'], [null, 'Eau', 'wasser']] },
  it: { profile: { name: 'Giulia', lang: 'it' }, trip: BARCELONA, typing: 'Pa', staff: /personale/, items: [['500 g', 'Pomodori', 'tomaten'], [null, 'Pane', 'brot'], ['2', 'Latte', 'milch'], ['6', 'Uova', 'eier'], [null, 'Olio d’oliva', 'olivenoel'], [null, 'Lamponi surgelati', 'himbeeren'], [null, 'Acqua', 'wasser']] },
  es: { profile: { name: 'Lucía', lang: 'es' }, trip: ROMA, typing: 'Le', staff: /personal/, items: [['500 g', 'Tomates', 'tomaten'], [null, 'Pan', 'brot'], ['2', 'Leche', 'milch'], ['6', 'Huevos', 'eier'], [null, 'Aceite de oliva', 'olivenoel'], [null, 'Frambuesas congeladas', 'himbeeren'], [null, 'Agua', 'wasser']] },
  nl: { profile: { name: 'Sanne', lang: 'nl' }, trip: BARCELONA, typing: 'Ro', staff: /personeel/, items: [['500 g', 'Tomaten', 'tomaten'], [null, 'Brood', 'brot'], ['2', 'Melk', 'milch'], ['6', 'Eieren', 'eier'], [null, 'Olijfolie', 'olivenoel'], [null, 'Diepvries frambozen', 'himbeeren'], [null, 'Water', 'wasser']] },
}

for (const [lang, cfg] of Object.entries(SHOTS)) {
  test.describe(lang, () => {
    test.use({
      viewport: { width: 375, height: 640 },
      deviceScaleFactor: 1.5,
      locale: { de: 'de-CH', en: 'en-GB', fr: 'fr-CH', it: 'it-CH', es: 'es-ES', nl: 'nl-NL' }[lang],
      permissions: ['geolocation'],
      geolocation: { latitude: cfg.trip.lat, longitude: cfg.trip.lon, accuracy: 10 },
    })
    test(`Landingpage-Fotos ${lang}`, async ({ page }) => {
      const json = (b: unknown) => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(b) })
      await page.route('**/*', (r) => (r.request().url().startsWith('http://localhost') ? r.continue() : r.abort()))
      await page.route(/nominatim/, (r) => r.fulfill(json({ address: { country_code: cfg.trip.iso } })))
      await page.route(/interpreter/, (r) => r.fulfill(json({ elements: [{ type: 'node', id: 1, lat: cfg.trip.lat + 0.00002, lon: cfg.trip.lon, tags: { shop: 'supermarket', name: cfg.trip.shop, brand: cfg.trip.shop, opening_hours: 'Mo-Sa 09:00-21:30' } }] })))
      await page.clock.setFixedTime(new Date(2026, 10, 23, 11, 0))
      await page.addInitScript(
        ({ id, cfg }) => {
          if (sessionStorage.getItem('seeded')) return
          sessionStorage.setItem('seeded', '1')
          const now = new Date(2026, 10, 23, 10, 50).toISOString()
          const items = cfg.items.map(([qty, text, conceptId], n) => ({ id: `00000000-0000-0000-0000-0000000000${10 + n}`, listId: id, text, lang: cfg.profile.lang, conceptId, qty, localOverride: null, checked: false, deleted: false, author: cfg.profile.name, createdAt: now, updatedAt: now }))
          localStorage.setItem('rl:locConsent', 'yes')
          localStorage.setItem('rl:profile', JSON.stringify(cfg.profile))
          localStorage.setItem('rl:lists', JSON.stringify([id]))
          localStorage.setItem('rl:list:' + id, JSON.stringify({ list: { id, name: cfg.trip.list, country: cfg.trip.country, updatedAt: now }, items }))
        },
        { id: LIST, cfg },
      )
      await page.goto(`/#/l/${LIST}`)
      // Ohne Supabase zeigt die App „nicht verbunden“: für die Fotos ausblenden
      await page.addStyleTag({ content: '.sync-badge { display: none !important }' })
      await page.waitForTimeout(1500)
      // Wasser abhaken: Einkauf beginnt, Ladenzeile zeigt „Im Mercadona“ (D-078)
      await page.locator('.item', { hasText: cfg.items[6][1] }).locator('.check').click()
      await page.waitForTimeout(2500)
      const shot = async (n: number) => {
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.waitForTimeout(600)
        await page.screenshot({ path: `public/landing/${lang}-${n}.png` })
      }
      await shot(1)
      await page.locator('.add input').pressSequentially(cfg.typing, { delay: 40 })
      await shot(2)
      await page.locator('.add input').fill('')
      await page.locator('body').click({ position: { x: 5, y: 630 } })
      await page.locator('.item', { hasText: cfg.items[4][1] }).getByRole('button', { name: /^(Mehr|More|Plus|Altro|Más|Meer)$/ }).click()
      await page.getByRole('menuitem', { name: cfg.staff }).click()
      await shot(3)
    })
  })
}
