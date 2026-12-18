// Weiche Übergänge (D-044): Mehrere Artikel kurz hintereinander hinzufügen darf die Liste nicht zappeln lassen.
// Einziger Test mit Animationen; die übrigen laufen mit „Bewegung reduzieren“.
import { test, expect, seed, item, LIST } from './helpers'

test.use({ contextOptions: { reducedMotion: 'no-preference' } })

test('Hinzufügen: Zeilen darunter gleiten in einem Zug nach unten, ohne Rücksprung', async ({ page }) => {
  await seed(page, [item(1, 'Qwx', null), item(2, 'Qwy', null), item(3, 'Qwz', null)])
  await page.goto(`/#/l/${LIST}`)
  await expect(page.locator('.item')).toHaveCount(3)
  await page.locator('.add input').click()
  await page.waitForTimeout(600) // Einblenden der Beispiele abwarten
  // Drei Artikel aus vorderen Abteilungen im Abstand weniger Bilder; gemessen wird die letzte Zeile pro Bild
  const tops = await page.evaluate(async () => {
    const input = document.querySelector<HTMLInputElement>('.add input')!
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    const submit = (v: string) => {
      setValue.call(input, v)
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.form!.requestSubmit()
    }
    const last = () => Array.from(document.querySelectorAll<HTMLElement>('.item')).at(-1)!
    const out: number[] = []
    const t0 = performance.now()
    let step = 0
    await new Promise<void>((done) => {
      const tick = () => {
        const t = performance.now() - t0
        const next = ['Apfel', 'Brot', 'Banane'][step]
        if (next && t >= [0, 120, 200][step]) {
          submit(next)
          step++
        }
        out.push(last().getBoundingClientRect().top)
        if (t < 900) requestAnimationFrame(tick)
        else done()
      }
      requestAnimationFrame(tick)
    })
    return out
  })
  await expect(page.locator('.item')).toHaveCount(6)
  const backwards = tops.slice(1).filter((y, i) => y < tops[i] - 2)
  expect(backwards, `Positionen: ${tops.map(Math.round).join(' ')}`).toEqual([])
  expect(Math.abs(tops.at(-1)! - tops.at(-2)!)).toBeLessThan(1) // am Ende in Ruhe
})
