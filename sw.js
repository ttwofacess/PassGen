importScripts('./sw-version.js')

const CACHE_PREFIX = 'passgen-'
const CACHE_NAME = `${CACHE_PREFIX}${self.PASSGEN_VERSION}`
const SCOPE_URL = new URL('./', self.location).href
const SCOPE_PATH = new URL(SCOPE_URL).pathname

const APP_SHELL = [
  './',
  './app.js',
  './js/clipboard.js',
  './js/constants.js',
  './js/generator.js',
  './js/pwa-install.js',
  './js/pwa-updates.js',
  './js/random.js',
  './js/render.js',
  './js/settings.js',
  './js/strength.js',
  './js/theme.js',
  './css/main.css',
  './css/base.css',
  './css/card.css',
  './css/tabs.css',
  './css/output.css',
  './css/strength.css',
  './css/options.css',
  './css/pwa-install.css',
  './css/pwa-update.css',
  './css/theme.css',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
].map((path) => new URL(path, SCOPE_URL).href)

let currentCachePromise = null

function currentCache() {
  if (!currentCachePromise) currentCachePromise = caches.open(CACHE_NAME)
  return currentCachePromise
}

async function previousCacheNeedsActivation() {
  const previousName = (await caches.keys())
    .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
    .sort()
    .at(-1)

  if (!previousName) return false

  const cache = await caches.open(previousName)
  const response = await cache.match(new URL('./index.html', SCOPE_URL).href)
  return Boolean(response?.redirected)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const existed = await caches.has(CACHE_NAME)
      const cache = await caches.open(CACHE_NAME)

      try {
        await cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' })))
      } catch (error) {
        if (!existed) await caches.delete(CACHE_NAME)
        throw error
      }

      if (await previousCacheNeedsActivation()) await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()

      const oldKeys = (await caches.keys()).filter(
        (key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME
      )
      const previousKey = oldKeys[oldKeys.length - 1]

      await Promise.all(
        oldKeys
          .filter((key) => key !== previousKey)
          .map((key) => caches.delete(key))
      )
    })()
  )
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting())
  }
})

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (!url.pathname.startsWith(SCOPE_PATH)) return

  if (request.mode === 'navigate') {
    event.respondWith(
      currentCache()
        .then((cache) => cache.match(SCOPE_URL))
        .then((cached) => cached || fetch(request))
    )
    return
  }

  event.respondWith(
    currentCache()
      .then((cache) => cache.match(request))
      .then((cached) => cached || fetch(request))
  )
})
