import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/grand-hotel/latin-400.css' // Schriftzug des App-Namens (D-060)
import './index.css'
import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill'
import flagFontUrl from 'country-flag-emoji-polyfill/dist/TwemojiCountryFlags.woff2?url'
import App from './App.tsx'
import { loadUiLang } from './i18n'
import { profileStore } from './lib/store'
import { guessLang } from './ui/format'
import { registerSW } from 'virtual:pwa-register'
import { hardReload, reloadIfOutdated } from './lib/hardReload'
import { installErrorReporting } from './lib/errors'
import { tidyStorage } from './lib/storageCleanup'

installErrorReporting()
// Windows zeigt Länderflaggen-Emojis nur als Buchstaben („ES“): dort eine Flaggen-Schrift aus der App nachladen (D-113).
// Geräte mit eigenen Flaggen laden sie nicht.
polyfillCountryFlagEmojis('Twemoji Country Flags', flagFontUrl)
// Gerätespeicher aufräumen, sobald die App steht (D-106)
window.setTimeout(() => tidyStorage(), 3000)

// Nach einem harten Neuladen (D-035) den Zeitstempel wieder aus der Adresse entfernen
if (new URLSearchParams(location.search).has('r')) {
  const url = new URL(location.href)
  url.searchParams.delete('r')
  history.replaceState(null, '', url.toString())
}

// Neue App-Versionen automatisch laden: Bei autoUpdate lädt die Seite neu, sobald eine neue Version bereitsteht.
// Geprüft wird beim Start, jede Stunde und immer wenn die App wieder in den Vordergrund kommt.
// Fehlt ein Teil der App (z. B. Wörterbuch einer Sprache), weil zwischen zwei Versionen gewechselt wurde: hart neu laden,
// höchstens einmal pro Minute (D-112). Safari merkt sich fehlgeschlagene Module, ein erneuter Versuch ohne Neuladen hilft nicht.
window.addEventListener('vite:preloadError', (e) => {
  try {
    const last = Number(sessionStorage.getItem('rl:preloadReload') ?? 0)
    if (Date.now() - last < 60_000) return
    sessionStorage.setItem('rl:preloadReload', String(Date.now()))
  } catch {
    /* ohne sessionStorage trotzdem versuchen */
  }
  e.preventDefault()
  void hardReload()
})

registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    if (!registration) return
    const check = () => {
      if (navigator.onLine) void registration.update().catch(() => {})
    }
    setInterval(check, 60 * 60 * 1000)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check()
    })
  },
})

// Zusätzlich (D-035): beim Start und beim Zurückkehren in die App prüfen, ob ein neuerer Build online ist –
// falls ja, hart neu laden (auch wenn der Service Worker hängt). Höchstens jede Minute.
let lastVersionCheck = 0
const versionCheck = () => {
  if (Date.now() - lastVersionCheck < 60_000) return
  lastVersionCheck = Date.now()
  void reloadIfOutdated()
}
versionCheck()
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') versionCheck()
})

// iOS lässt die Seite nach dem Schliessen der Tastatur manchmal ein Stück verschoben, obwohl alles Platz hat:
// Dann erscheint ein Scrollbalken und die Kopfzeile ist oben angeschnitten. Passt die Seite, zurück nach oben (S-053).
function resetStrayScroll() {
  setTimeout(() => {
    if (window.scrollY > 0 && document.documentElement.scrollHeight <= window.innerHeight + 1) window.scrollTo(0, 0)
  }, 300)
}
window.visualViewport?.addEventListener('resize', resetStrayScroll)
document.addEventListener('focusout', resetStrayScroll)

// Sprache der Oberfläche vor dem ersten Anzeigen laden (D-022): Profilsprache, sonst Gerätesprache
const startLang = profileStore.get()?.lang ?? guessLang()
void loadUiLang(startLang).finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
