/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { staticPages } from './src/staticPages.ts'

// Kennung dieses Builds (D-035): steckt im Code und in version.json. Weichen beide ab, lädt die App neu.
const BUILD_ID = process.env.GITHUB_SHA?.slice(0, 12) || new Date().toISOString()

const versionFile = (): Plugin => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) })
  },
})

// Content-Security-Policy (D-049): nur im Build, der Entwicklungsserver braucht Inline-Skripte und WebSockets.
// Neue externe Dienste hier und in src/privacyText.ts eintragen.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.openfoodfacts.org",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://overpass-api.de https://overpass.private.coffee https://nominatim.openstreetmap.org https://*.openfoodfacts.org https://api.frankfurter.dev",
  "worker-src 'self'",
  "manifest-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')
// Feste Seiten Datenschutz und „Über das Projekt“ (D-091) beim Build erzeugen
const staticPagesPlugin = (): Plugin => ({
  name: 'static-pages',
  apply: 'build',
  generateBundle() {
    for (const [fileName, source] of Object.entries(staticPages())) this.emitFile({ type: 'asset', fileName, source })
  },
})

const cspMeta = (): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
})

// Die App liegt an der Wurzel der Domain (D-006). Ohne eigene Domain auf GitHub Pages: BASE_PATH=/<repo-name>/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  // Ungenutzte Teile von supabase-js durch Platzhalter ersetzen (Datei-Speicher, Edge Functions): kleineres Start-Bundle
  resolve: {
    alias: {
      '@supabase/storage-js': new URL('./src/lib/supabaseStubs.ts', import.meta.url).pathname,
      '@supabase/functions-js': new URL('./src/lib/supabaseStubs.ts', import.meta.url).pathname,
    },
  },
  // Tests: supabase-js durch Vite laufen lassen, damit die Platzhalter auch dort gelten (tests/supabaseStubs.test.ts)
  test: { server: { deps: { inline: [/@supabase\/supabase-js/] } } },
  plugins: [
    react(),
    versionFile(),
    cspMeta(),
    staticPagesPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Registrierung in src/main.tsx (mit Update-Prüfung)
      includeAssets: ['favicon.svg', 'logo-transparent.svg', 'favicon-32.png', 'apple-touch-icon.png'],
      workbox: {
        // Schrift des App-Namens auch offline (D-060)
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // Startseiten /de/ und /en/ (D-090) nicht offline speichern und nicht durch die App ersetzen.
        // Ebenso Dateien mit Endung (sitemap.xml, robots.txt …): sonst öffnet der Service Worker dort die App.
        // Flaggen-Schrift (D-113) nur auf Geräten ohne eigene Flaggen: nicht vorab laden, nach dem ersten Laden offline aus dem Cache
        globIgnores: ['assets/TwemojiCountryFlags-*', '404.html', 'de/**', 'en/**', 'fr/**', 'it/**', 'es/**', 'nl/**', 'landing/**', 'datenschutz/**', 'privacy/**', 'ueber/**', 'about/**'],
        navigateFallbackDenylist: [/^\/(de|en|fr|it|es|nl|datenschutz|privacy|ueber|about)(\/|$)/, /\.[a-z0-9]+$/i],
        // Einmal angesehene Produktfotos bleiben offline verfügbar
        runtimeCaching: [
          {
            urlPattern: /\/assets\/TwemojiCountryFlags-[^/]*\.woff2$/,
            handler: 'CacheFirst',
            options: { cacheName: 'flag-font', expiration: { maxEntries: 2 } },
          },
          {
            urlPattern: /^https:\/\/images\.openfoodfacts\.org\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'off-images',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Cart on the Road – Einkaufsliste für Reisen',
        short_name: 'Cart',
        description: 'Geteilte Einkaufsliste, die jeden Artikel in der Landessprache zeigt.',
        theme_color: '#15803d',
        background_color: '#f8fafc',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
})
