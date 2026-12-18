// Merkmale wie „gefroren“ (❄️), „bio“ (🌱), „laktosefrei“ (D-098).
// Das Wörterbuch kennt „Himbeeren“, aber nicht jede Kombination. Steht ein Merkmal im eingegebenen Text,
// zeigt die App es zusätzlich in der Landessprache – in der Grundform, ohne Anspruch auf korrekte Beugung
// („frambuesas“ + „congelado“). Für häufige Kombinationen gibt es eigene Begriffe (TK-Beeren, TK-Spinat …).
import type { Lang } from '../data/dictionary'
import { CONCEPT_BY_ID } from '../data/dictionary'
import { allowedEdits, editDistance, normalize, suggest } from './translate'

type Attribute = {
  id: string
  icon?: string
  /** Wortanfänge, an denen das Merkmal im eingegebenen Text erkannt wird (wie von normalize() geschrieben) */
  words: Partial<Record<Lang, string[]>>
  /** Anzeige in der Landessprache */
  label: Record<Lang, string>
  /** Artikel, die das Merkmal schon enthalten (dann kein Zusatz) */
  skip: (conceptId: string) => boolean
}

const ATTRIBUTES: Attribute[] = [
  {
    id: 'frozen',
    icon: '❄️',
    words: {
      // Tippfehler wie „gefrohren“, „teifgekühlt“ erkennt die unscharfe Suche (D-105)
      de: ['gefroren', 'tiefgekuhlt', 'tiefgefroren', 'tiefkuhl', 'tk'],
      en: ['frozen'],
      es: ['congelad'],
      pt: ['congelad'],
      fr: ['surgel', 'congel'],
      it: ['surgelat', 'congelat'],
      nl: ['diepvries', 'bevroren'],
      hr: ['smrznut', 'zamrznut'],
      el: ['κατεψυγμεν'],
      vi: ['đông lạnh'],
      zh: ['冷凍'],
    },
    label: { de: 'tiefgekühlt', en: 'frozen', es: 'congelado', pt: 'congelado', fr: 'surgelé', it: 'surgelato', nl: 'diepvries', hr: 'smrznuto', el: 'κατεψυγμένο', vi: 'đông lạnh', zh: '冷凍' },
    // Tiefkühl-Begriffe haben es schon; Gefrierbeutel („bolsas de congelación“) sind nicht gefroren
    skip: (id) => CONCEPT_BY_ID.get(id)?.category === 'tk' || id === 'gefrierbeutel',
  },
  {
    id: 'organic',
    icon: '🌱',
    words: { de: ['bio'], en: ['organic'], es: ['ecologic', 'bio'], pt: ['biologic', 'bio'], fr: ['bio'], it: ['biologic', 'bio'], nl: ['biologisch', 'bio'], hr: ['organsk', 'bio'], el: ['βιολογικ'], vi: ['hữu cơ'], zh: ['有機'] },
    label: { de: 'Bio', en: 'organic', es: 'ecológico', pt: 'biológico', fr: 'bio', it: 'biologico', nl: 'biologisch', hr: 'organski', el: 'βιολογικό', vi: 'hữu cơ', zh: '有機' },
    skip: () => false,
  },
  {
    id: 'lactosefree',
    words: { de: ['laktosefrei'], en: ['lactose free', 'lactose-free'], es: ['sin lactosa'], pt: ['sem lactose'], fr: ['sans lactose'], it: ['senza lattosio'], nl: ['lactosevrij'], hr: ['bez laktoze'], el: ['χωρις λακτοζη'], vi: ['không lactose'], zh: ['無乳糖'] },
    label: { de: 'laktosefrei', en: 'lactose-free', es: 'sin lactosa', pt: 'sem lactose', fr: 'sans lactose', it: 'senza lattosio', nl: 'lactosevrij', hr: 'bez laktoze', el: 'χωρίς λακτόζη', vi: 'không lactose', zh: '無乳糖' },
    skip: (id) => id === 'laktosefrei',
  },
  {
    id: 'glutenfree',
    words: { de: ['glutenfrei'], en: ['gluten free', 'gluten-free'], es: ['sin gluten'], pt: ['sem gluten'], fr: ['sans gluten'], it: ['senza glutine'], nl: ['glutenvrij'], hr: ['bez glutena'], el: ['χωρις γλουτενη'], vi: ['không gluten'], zh: ['無麩質'] },
    label: { de: 'glutenfrei', en: 'gluten-free', es: 'sin gluten', pt: 'sem glúten', fr: 'sans gluten', it: 'senza glutine', nl: 'glutenvrij', hr: 'bez glutena', el: 'χωρίς γλουτένη', vi: 'không gluten', zh: '無麩質' },
    skip: () => false,
  },
  {
    id: 'vegan',
    words: { de: ['vegan'], en: ['vegan'], es: ['vegan'], pt: ['vegan'], fr: ['vegan', 'vegetalien'], it: ['vegan'], nl: ['vegan', 'veganistisch'], hr: ['vegan'], el: ['vegan'], vi: ['thuần chay'], zh: ['純素', '全素'] },
    label: { de: 'vegan', en: 'vegan', es: 'vegano', pt: 'vegano', fr: 'végétalien', it: 'vegano', nl: 'veganistisch', hr: 'veganski', el: 'vegan', vi: 'thuần chay', zh: '純素' },
    skip: () => false,
  },
]

export type ShownAttribute = { id: string; text: string; icon?: string; label: string }

/** Merkmale im eingegebenen Text, als Zusatz in der Landessprache. Leer, wenn der Artikel sie schon enthält. */
export function attributesFor(text: string, lang: Lang, conceptId: string | null, target: Lang): ShownAttribute[] {
  if (!conceptId) return []
  const n = normalize(text, lang)
  const padded = ` ${n.replace(/-/g, ' ')} `
  const out: ShownAttribute[] = []
  for (const a of ATTRIBUTES) {
    if (a.skip(conceptId)) continue
    const words = (a.words[lang] ?? []).map((w) => normalize(w, lang).replace(/-/g, ' '))
    // Chinesisch ohne Leerzeichen: enthalten genügt; sonst am Wortanfang („tiefgekühlte“, „TK-Spinat“)
    const tokens = lang === 'zh' ? [] : padded.trim().split(' ')
    const hit = words.some((w) => (lang === 'zh' ? n.includes(w) : padded.includes(` ${w}`) || (!w.includes(' ') && tokens.some((t) => fuzzyStart(t, w, lang)))))
    if (hit) out.push({ id: a.id, text: `${a.icon ? a.icon + ' ' : ''}${a.label[target]}`, icon: a.icon, label: a.label[target] })
  }
  return out
}

/** Beginnt das Wort mit dem Merkmal, bis auf Tippfehler? „gefrohrene“ ~ „gefroren“, „teifgekuhlt“ ~ „tiefgekuhlt“ (D-105) */
function fuzzyStart(token: string, word: string, lang: Lang): boolean {
  const max = allowedEdits(word.length, lang)
  if (!max || token.length < word.length - max) return false
  return [word.length - 1, word.length, word.length + 1].some((len) => editDistance(token.slice(0, len), word, max) <= max)
}

/** Ist das Wort (normalisiert) ein Merkmal? partial: auch angefangene Wörter ab 3 Zeichen („tiefg“), beim Tippen */
function attributeOf(token: string, lang: Lang, partial: boolean): Attribute | undefined {
  return ATTRIBUTES.find((a) =>
    (a.words[lang] ?? []).some((w) => {
      const nw = normalize(w, lang)
      if (nw.includes(' ')) return false // mehrteilige Merkmale („sin lactosa“) nur über attributesFor
      if (token.startsWith(nw) || (partial && token.length >= 3 && nw.startsWith(token))) return true
      return fuzzyStart(token, nw, lang)
    }),
  )
}

/**
 * Eingabe ohne Merkmal-Wörter, in der eingegebenen Schreibweise (D-098):
 * „himbeeren tiefgekühlt“ → { rest: 'himbeeren', ids: ['frozen'] }, „TK-Himbeeren“ → { rest: 'Himbeeren', ids: ['frozen'] }.
 * Chinesisch (ohne Leerzeichen) wird nicht zerlegt.
 */
export function splitAttributes(text: string, lang: Lang, partial = false): { rest: string; ids: string[] } {
  if (lang === 'zh') return { rest: text, ids: [] }
  const ids: string[] = []
  const rest: string[] = []
  for (const raw of text.replace(/[()]/g, ' ').split(/[\s-]+/).filter(Boolean)) {
    const a = attributeOf(normalize(raw, lang), lang, partial)
    if (a) {
      if (!ids.includes(a.id)) ids.push(a.id)
    } else rest.push(raw)
  }
  return { rest: rest.join(' '), ids }
}

/** Merkmal in einer Sprache, mit Symbol: „❄️ tiefgekühlt“ */
export function attributeLabel(id: string, lang: Lang, icon = true): string {
  const a = ATTRIBUTES.find((x) => x.id === id)
  if (!a) return id
  return `${icon && a.icon ? a.icon + ' ' : ''}${a.label[lang]}`
}

/**
 * Vorschläge beim Tippen, auch mit Merkmal (D-098): „himbeeren tiefg“ → „Himbeeren (tiefgekühlt)“.
 * Zuerst die normalen Treffer („tiefgekühlte Beeren“ ist ein eigener Begriff), dann Artikel + Merkmal.
 */
export function suggestWithAttributes(input: string, lang: Lang, limit = 5, region?: string): { id: string; name: string }[] {
  const plain = suggest(input, lang, limit, region)
  if (plain.length >= limit) return plain
  const { rest, ids } = splitAttributes(input, lang, true)
  if (!ids.length || !rest.trim()) return plain
  const extra = suggest(rest, lang, limit, region)
    .filter((x) => !plain.some((p) => p.id === x.id))
    .map((x) => {
      const own = ids.filter((id) => !ATTRIBUTES.find((a) => a.id === id)?.skip(x.id))
      return own.length ? { id: x.id, name: `${x.name} (${own.map((id) => attributeLabel(id, lang, false)).join(', ')})` } : x
    })
  return [...plain, ...extra].slice(0, limit)
}

/** Merkmale zum An- und Abwählen beim Bearbeiten (D-114), ohne die, die der Artikel schon enthält (❄️ bei TK-Spinat) */
export function attributeChoices(conceptId: string | null, lang: Lang): { id: string; text: string }[] {
  return ATTRIBUTES.filter((a) => !conceptId || !a.skip(conceptId)).map((a) => ({ id: a.id, text: attributeLabel(a.id, lang) }))
}

/** Name und gewählte Merkmale zu einem Text wie bei den Vorschlägen (D-098): „Himbeeren (tiefgekühlt, Bio)“ */
export function withAttributes(name: string, ids: string[], lang: Lang): string {
  const order = ATTRIBUTES.map((a) => a.id).filter((id) => ids.includes(id))
  return order.length ? `${name} (${order.map((id) => attributeLabel(id, lang, false)).join(', ')})` : name
}
