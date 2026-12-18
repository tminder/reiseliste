// Weiche Übergänge bei Statuswechseln (D-044): Zeilen gleiten an ihren neuen Platz (FLIP),
// neue oder von anderen geänderte Zeilen leuchten kurz auf, gelöschte gleiten hinaus.
// Bei „Bewegung reduzieren“ im System gibt es nur Farbwechsel.
import { useLayoutEffect, useRef } from 'react'

export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * Kurzes Aufleuchten einer Zeile. Bei „Bewegung reduzieren“ ohne Animation: Die Zeile wird
 * kurz eingefärbt und blendet dann über einen einfachen Farbübergang zurück.
 */
export function flash(el: Element) {
  const cls = reducedMotion() ? 'flash-static' : 'flash'
  el.classList.remove('flash', 'flash-static')
  void (el as HTMLElement).offsetWidth // Animation neu starten
  el.classList.add(cls)
  window.setTimeout(() => el.classList.remove(cls), cls === 'flash' ? 1700 : 1400)
}

export function isOnScreen(el: Element): boolean {
  const r = el.getBoundingClientRect()
  return r.top >= 0 && r.bottom <= window.innerHeight
}

/** Zeile sichtbar machen, falls sie ausserhalb des Bildschirms liegt */
export function reveal(el: Element) {
  const r = el.getBoundingClientRect()
  if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
}

/** Zeile(n) hinausgleiten lassen, danach erst entfernen */
export async function slideOut(els: Element[]) {
  if (reducedMotion() || !els.length || !('animate' in Element.prototype)) return
  await Promise.all(
    els.map(
      (el) =>
        (el as HTMLElement).animate(
          [
            { opacity: 1, transform: 'translateX(0)' },
            { opacity: 0, transform: 'translateX(-48px)' },
          ],
          { duration: 200, easing: 'ease-in', fill: 'forwards' },
        ).finished,
    ),
  ).catch(() => {})
}

type Snapshot = { top: number; stamp: string }

const EASE = 'cubic-bezier(.2,.8,.2,1)'
const MOVE_MS = 280
/** So lange nach dem Erscheinen leuchtet eine Zeile nicht nochmals auf (Echo der eigenen Speicherung vom Server) */
const QUIET_AFTER_ADD_MS = 4000

/** Laufende Gleit-Animation pro Element, damit eine neue sie nahtlos ablösen kann */
const running = new WeakMap<Element, Animation>()

/** Aktuelle vertikale Verschiebung durch eine laufende Animation (translateY), 0 wenn keine */
function shiftOf(el: HTMLElement): number {
  const tf = getComputedStyle(el).transform
  if (!tf || tf === 'none') return 0
  try {
    return new DOMMatrixReadOnly(tf).m42
  } catch {
    return 0
  }
}

/**
 * Beobachtet alle Elemente mit data-item-id im Container. Nach jedem Rendern:
 * – verschobene Zeilen gleiten von der alten an die neue Position,
 * – neue Zeilen blenden ein und leuchten einmal auf (onNew bekommt die IDs, z. B. zum Hinscrollen),
 * – Zeilen mit geändertem data-stamp, die nicht lokal geändert wurden (isLocal), leuchten auf.
 *
 * Gemessen wird die Position im Layout, ohne laufende Animationen. So lösen weitere Renderdurchgänge
 * kurz nach einer Änderung (Sync-Status, Antwort des Servers) keine neuen Sprünge aus, und eine Zeile,
 * die während einer laufenden Animation nochmals verschoben wird, gleitet ohne Neustart weiter (D-044).
 */
export function useFlip(
  container: React.RefObject<HTMLElement | null>,
  isLocal: (id: string) => boolean,
  onNew?: (els: HTMLElement[]) => void,
) {
  const prev = useRef<Map<string, Snapshot> | null>(null)
  const addedAt = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    const root = container.current
    if (!root) return
    // Zeilen und Abteilungs-Überschriften (data-flip) gleiten mit, nur Zeilen leuchten auf
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-item-id], [data-flip]'))
    const keyOf = (el: HTMLElement) => el.dataset.itemId ?? `flip:${el.dataset.flip}`
    const next = new Map<string, Snapshot>()
    const shifts = new Map<HTMLElement, number>()
    for (const el of els) {
      const shift = running.has(el) ? shiftOf(el) : 0
      shifts.set(el, shift)
      next.set(keyOf(el), { top: el.getBoundingClientRect().top + window.scrollY - shift, stamp: el.dataset.stamp ?? '' })
    }
    const before = prev.current
    prev.current = next
    if (!before) return // erstes Rendern: nichts animieren
    const motion = !reducedMotion() && 'animate' in Element.prototype
    const now = Date.now()
    const added: HTMLElement[] = []
    for (const el of els) {
      const id = keyOf(el)
      const isItem = !!el.dataset.itemId
      const cur = next.get(id)!
      const old = before.get(id)
      if (!old && !isItem) continue
      if (!old) {
        added.push(el)
        addedAt.current.set(id, now)
        flash(el)
        if (motion)
          el.animate(
            [
              { opacity: 0, transform: 'scale(0.97)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: MOVE_MS, easing: EASE },
          )
        continue
      }
      const dy = old.top - cur.top
      // Nur bei echter Verschiebung im Layout; eine laufende Animation läuft sonst ungestört weiter
      if (motion && Math.abs(dy) > 2) {
        const from = dy + (shifts.get(el) ?? 0)
        running.get(el)?.cancel()
        const anim = el.animate([{ transform: `translateY(${from}px)` }, { transform: 'none' }], { duration: MOVE_MS, easing: EASE })
        running.set(el, anim)
        anim.onfinish = anim.oncancel = () => {
          if (running.get(el) === anim) running.delete(el)
        }
      }
      if (isItem && old.stamp !== cur.stamp && !isLocal(id) && now - (addedAt.current.get(id) ?? 0) > QUIET_AFTER_ADD_MS) flash(el)
    }
    for (const [id, at] of addedAt.current) if (now - at > QUIET_AFTER_ADD_MS) addedAt.current.delete(id)
    if (added.length && onNew) onNew(added)
  })
}
