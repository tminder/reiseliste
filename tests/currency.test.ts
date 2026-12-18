// Datum des Kurses beim Umrechnen (D-093)
import { describe, expect, it } from 'vitest'
import { rateDay } from '../src/lib/currency'

describe('rateDay', () => {
  const now = new Date(2026, 11, 18, 20, 39) // 18.12.2026, abends lokal
  it('heute, gestern, sonst Datum', () => {
    expect(rateDay('2026-12-18', 'de-CH', now)).toBe('heute')
    expect(rateDay('2026-12-17', 'de-CH', now)).toBe('gestern')
    expect(rateDay('2026-12-12', 'de-CH', now)).toBe('12.12.2026')
  })
  it('Datum einer Notenbank, die schon im nächsten Tag ist, gilt als heute', () => {
    expect(rateDay('2026-12-19', 'de-CH', now)).toBe('heute')
  })
  it('liest den Kalendertag lokal, nicht als Mitternacht UTC', () => {
    const early = new Date(2026, 11, 18, 0, 30)
    expect(rateDay('2026-12-18', 'de-CH', early)).toBe('heute')
  })
  it('ohne gültiges Datum leer', () => {
    expect(rateDay('', 'de-CH', now)).toBe('')
  })
})
