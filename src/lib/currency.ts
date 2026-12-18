// Währung umrechnen (D-093): Währung des Reiselands ↔ eigene Währung.
// Kurse: Frankfurter (api.frankfurter.dev, Referenzkurse u. a. der EZB, ohne Schlüssel), 12 Stunden auf dem Gerät gespeichert.
// Ohne Netz gilt der letzte gespeicherte Kurs mit seinem Datum.
import type { Profile } from './store'
import { t } from '../i18n'

/** Währung je Reiseland (App-Code ohne Region reicht für die Schweiz und Belgien) */
const COUNTRY_CURRENCY: Record<string, string> = {
  ES: 'EUR', PT: 'EUR', IT: 'EUR', FR: 'EUR', GR: 'EUR', CY: 'EUR', HR: 'EUR', NL: 'EUR', BE: 'EUR', LU: 'EUR',
  MT: 'EUR', IE: 'EUR', DE: 'EUR', AT: 'EUR', CH: 'CHF', LI: 'CHF', GB: 'GBP', US: 'USD', MX: 'MXN', BR: 'BRL',
  AR: 'ARS', CA: 'CAD', AU: 'AUD', NZ: 'NZD', VN: 'VND', TW: 'TWD',
}

/** Auswahl der eigenen Währung */
export const CURRENCIES = ['CHF', 'EUR', 'GBP', 'USD', 'CAD', 'AUD', 'NZD', 'MXN', 'BRL', 'ARS', 'VND', 'TWD']

export const countryCurrency = (country: string): string | null => COUNTRY_CURRENCY[country.split('-')[0]] ?? null

/** Eigene Währung: gespeicherte Wahl, sonst aus Profil (Deutsch (Schweiz) → CHF) bzw. Gerätesprache (en-GB → GBP), sonst EUR */
export function homeCurrency(profile: Profile): string {
  try {
    const saved = localStorage.getItem('rl:homeCurrency')
    if (saved && CURRENCIES.includes(saved)) return saved
  } catch {
    /* egal */
  }
  if (profile.region === 'de-CH') return 'CHF'
  const region = (typeof navigator !== 'undefined' ? navigator.language : '').split('-')[1]?.toUpperCase()
  return (region && COUNTRY_CURRENCY[region]) || 'EUR'
}

export function setHomeCurrency(code: string) {
  try {
    localStorage.setItem('rl:homeCurrency', code)
  } catch {
    /* egal */
  }
}

export type Rate = { rate: number; date: string; at: number }
const FRESH_MS = 12 * 60 * 60 * 1000

function cached(base: string, quote: string): Rate | null {
  try {
    const raw = localStorage.getItem(`rl:rate:${base}-${quote}`)
    return raw ? (JSON.parse(raw) as Rate) : null
  } catch {
    return null
  }
}

/** Kurs „1 base = rate quote“. Gespeicherter Kurs bis 12 Stunden, sonst neu; ohne Netz der letzte gespeicherte. */
export async function getRate(base: string, quote: string): Promise<Rate | null> {
  if (base === quote) return { rate: 1, date: '', at: Date.now() }
  const old = cached(base, quote)
  if (old && Date.now() - old.at < FRESH_MS) return old
  try {
    const res = await fetch(`https://api.frankfurter.dev/v2/rate/${base}/${quote}`)
    if (!res.ok) return old
    const data = (await res.json()) as { rate?: number; date?: string }
    if (typeof data.rate !== 'number' || !(data.rate > 0)) return old
    const rate: Rate = { rate: data.rate, date: data.date ?? '', at: Date.now() }
    try {
      localStorage.setItem(`rl:rate:${base}-${quote}`, JSON.stringify(rate))
    } catch {
      /* egal */
    }
    return rate
  } catch {
    return old
  }
}

/** Betrag hübsch: „9.40“, bei grossen Zahlen ohne Nachkommastellen („245 000“) */
export function formatMoney(n: number, currency: string, locale: string, symbol = true): string {
  const big = Math.abs(n) >= 1000 || currency === 'VND'
  const digits = { maximumFractionDigits: big ? 0 : 2, minimumFractionDigits: big ? 0 : 2 }
  return new Intl.NumberFormat(locale, symbol ? { style: 'currency', currency, ...digits } : digits).format(n)
}

/** Kurs mit höchstens 4 gültigen Ziffern: „0.93“, „1.064“, „25 840“ */
export function formatRate(n: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: n >= 1000 ? 6 : 4 }).format(Math.round(n * 1e4) / 1e4)
}

/**
 * Datum des Kurses (D-093): „heute“, „gestern“ oder das Datum. „2026-12-18“ ist ein Kalendertag, nicht Mitternacht UTC:
 * als lokaler Tag lesen, sonst zeigt Amerika den Vortag. Frankfurter übernimmt das Datum der Notenbank; Banken in
 * Asien und Ozeanien sind schon im nächsten Tag. Ein Datum nach dem eigenen heute gilt darum als heute.
 */
export function rateDay(date: string, locale: string, now = new Date()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date)
  if (!m) return ''
  const day = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((today.getTime() - day.getTime()) / 86_400_000)
  if (diff <= 0) return t('today')
  if (diff === 1) return t('yesterday')
  return day.toLocaleDateString(locale)
}
