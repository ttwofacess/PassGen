export const UPDATE_AVAILABLE_EVENT = 'passgen:update-available'

const MIN_CHECK_INTERVAL = 60_000
const PERIODIC_CHECK_INTERVAL = 60 * 60 * 1000

let registration = null
let waitingWorker = null
let notifiedWorker = null
let lastCheck = 0
let periodicTimer = null
let initialized = false
let notice = null
let noticeStatus = null
const watchedWorkers = new WeakSet()

const UPDATE_NOTICE_MESSAGE = 'Hay una nueva versión disponible. Al actualizar se generará un resultado nuevo.'

function showNotice() {
  if (!notice || !notice.hidden) return

  notice.hidden = false
  if (noticeStatus) noticeStatus.textContent = UPDATE_NOTICE_MESSAGE
}

function hideNotice() {
  if (!notice) return

  notice.hidden = true
  if (noticeStatus) noticeStatus.textContent = ''
}

function initUpdateNotice() {
  notice = document.querySelector('#pwa-update')
  noticeStatus = document.querySelector('#pwa-update-status')
  const later = document.querySelector('#pwa-update-later')

  if (!notice) return

  window.addEventListener(UPDATE_AVAILABLE_EVENT, showNotice)
  later?.addEventListener('click', hideNotice)
}

function announce(worker) {
  if (!worker || worker === notifiedWorker) return
  if (!registration || !registration.active) return
  if (registration.waiting !== worker) return

  notifiedWorker = worker
  waitingWorker = worker
  window.dispatchEvent(
    new CustomEvent(UPDATE_AVAILABLE_EVENT, { detail: { worker } })
  )
}

function watchWorker(worker) {
  if (!worker || watchedWorkers.has(worker)) return
  watchedWorkers.add(worker)

  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed') announce(worker)
  })
}

function checkWaiting(reg) {
  if (reg.waiting) {
    watchWorker(reg.waiting)
    announce(reg.waiting)
  }
  if (reg.installing) watchWorker(reg.installing)
}

async function checkForUpdate({ force = false } = {}) {
  if (!registration) return
  if (document.visibilityState !== 'visible') return
  if (!navigator.onLine) return

  const now = Date.now()
  if (!force && now - lastCheck < MIN_CHECK_INTERVAL) return
  lastCheck = now

  try {
    await registration.update()
  } catch (error) {
    console.warn('No se pudo comprobar si hay una nueva versión:', error)
  }
}

function startPeriodicCheck() {
  if (periodicTimer !== null) return
  periodicTimer = window.setInterval(() => checkForUpdate(), PERIODIC_CHECK_INTERVAL)
}

async function register() {
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', {
      scope: './',
      updateViaCache: 'none',
    })
    registration = reg
    lastCheck = Date.now()

    reg.addEventListener('updatefound', () => watchWorker(reg.installing))

    checkWaiting(reg)
    startPeriodicCheck()
  } catch (error) {
    console.error('No se pudo registrar el service worker:', error)
  }
}

export function initPwaUpdates() {
  if (initialized || !('serviceWorker' in navigator)) return
  initialized = true

  initUpdateNotice()

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate()
  })

  window.addEventListener('online', () => checkForUpdate())

  register()
}

export function getWaitingWorker() {
  return waitingWorker
}

export function requestUpdateCheck({ force = false } = {}) {
  return checkForUpdate({ force })
}
