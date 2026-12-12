// Zusammenrechnen von Mengen bei doppelten Artikeln (D-045)
import { describe, expect, it } from 'vitest'
import { addQty, canAddQty, stepQty } from '../src/lib/qty'

describe('addQty', () => {
  it.each([
    [null, null, '2'],
    [null, '2', '3'],
    ['2', '3', '5'],
    ['2x', '1', '3'],
    ['500 g', '1 kg', '1,5 kg'],
    ['200 g', '300 g', '500 g'],
    ['1,5 l', '500 ml', '2 l'],
    ['33 cl', '33 cl', '660 ml'],
    ['2 Packungen', '1 Packungen', '3 Packungen'],
    ['1 Packung', '500 g', null],
    [null, '500 g', null],
    ['2 × 100 g', '1 × 100 g', '3 × 100 g'],
    ['2 Packungen × 500 g', '2 Packungen × 500 g', '4 Packungen × 500 g'],
    ['2 × 100 g', '1 × 200 g', null],
    ['2 × 100 g', null, null],
    ['2', '2 × 100 g', null],
  ])('%s + %s = %s', (a, b, out) => {
    expect(addQty(a, b)).toBe(out)
  })
})

describe('canAddQty', () => {
  it('nur gleiche Einheiten und Packungsgrössen', () => {
    expect(canAddQty(null, '2')).toBe(true)
    expect(canAddQty('500 g', '1 kg')).toBe(true)
    expect(canAddQty('2', '2 × 100 g')).toBe(false)
    expect(canAddQty('2 × 100 g', '3 × 100 g')).toBe(true)
    expect(canAddQty('1 Packung', '500 g')).toBe(false)
  })
})

describe('stepQty (Wischen, D-110)', () => {
  it('Stück: +1 / −1, 1 wird „ohne Menge“', () => {
    expect(stepQty(null, 1)).toBe('2')
    expect(stepQty('2', 1)).toBe('3')
    expect(stepQty('2', -1)).toBe(null)
    expect(stepQty(null, -1)).toBe(undefined)
    expect(stepQty('3 Stk', -1)).toBe('2')
  })
  it('Gramm und Liter behalten die Einheit', () => {
    expect(stepQty('500 g', 1)).toBe('600 g')
    expect(stepQty('100 g', -1)).toBe('50 g')
    expect(stepQty('50 g', -1)).toBe(undefined)
    expect(stepQty('1 kg', 1)).toBe('1,25 kg')
    expect(stepQty('1 kg', -1)).toBe('900 g')
    expect(stepQty('1,5 l', -1)).toBe('1,25 l')
    expect(stepQty('200 ml', 1)).toBe('250 ml')
  })
  it('Packungen zählen die Anzahl, unlesbare Mengen bleiben', () => {
    expect(stepQty('2 × 100 g', 1)).toBe('3 × 100 g')
    expect(stepQty('1 × 100 g', -1)).toBe(undefined)
    expect(stepQty('2 Packungen', -1)).toBe('1 Packungen')
    expect(stepQty('etwas', 1)).toBe(undefined)
  })
})
