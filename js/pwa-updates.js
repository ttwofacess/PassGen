export const UPDATE_AVAILABLE_EVENT = 'passgen:update-available'

const MIN_CHECK_INTERVAL = 60_000
const PERIODIC_CHECK_INTERVAL = 60 * 60 * 1000
const ACTIVATION_TIMEOUT = 10_000

const NOTICE_MESSAGES = {
  update: {
    title: 'Hay una nueva versión disponible',
    note: 'Al actualizar se recargará la app y se generará un resultado nuevo.',
    primary: 'Actualizar ahora',
    status: 'Hay una nueva versión disponible. Al actualizar se generará un resultado nuevo.',
  },
  reload: {
    title: 'La aplicación se actualizó',
    note: 'Otra pestaña activó una nueva versión. Recargá esta pestaña para continuar.',
    primary: 'Recargar ahora',
    status: 'La aplicación se actualizó en otra pestaña. Recargá esta pestaña para continuar.',
  },
}

let registration = null
let waitingWorker = null
let notifiedWorker = null
let lastCheck = 0
let periodicTimer = null
let initialized = false
let hadController = false
let activating = false
let reloaded = false
let activationTimer = null
let notice = null
let noticeTitle = null
let noticeNote = null
let noticeStatus = null
let updateNow = null
let noticeMode = 'update'
const watchedWorkers = new WeakSet()

function showNotice(mode) {
  if (!notice) return

  const messages = NOTICE_MESSAGES[mode]
  noticeMode = mode
  if (noticeTitle) noticeTitle.textContent = messages.title
  if (noticeNote) noticeNote.textContent = messages.note
  if (updateNow) updateNow.textContent = messages.primary
  notice.hidden = false
  if (noticeStatus) noticeStatus.textContent = messages.status
}

function showUpdateNotice() {
  if (!notice) return
  if (!notice.hidden && (noticeMode === 'update' || noticeMode === 'reload')) return
  showNotice('update')
}

function showReloadNotice() {
  if (!notice) return
  if (!notice.hidden && noticeMode === 'reload') return
  showNotice('reload')
}

function hideNotice() {
  if (!notice) return

  notice.hidden = true
  if (noticeStatus) noticeStatus.textContent = ''
}

function setPrimaryBusy(busy) {
  if (!updateNow) return

  updateNow.disabled = busy
  updateNow.textContent = busy
    ? 'Actualizando…'
    : NOTICE_MESSAGES[noticeMode].primary
}

function clearActivationTimer() {
  if (activationTimer === null) return
  window.clearTimeout(activationTimer)
  activationTimer = null
}

function reloadOnce() {
  if (reloaded) return
  reloaded = true
  clearActivationTimer()
  window.location.reload()
}

function failActivation() {
  clearActivationTimer()
  activating = false
  setPrimaryBusy(false)

  if (registration && !registration.waiting) hideNotice()
  if (noticeStatus) {
    noticeStatus.textContent = 'No se pudo activar la actualización. Intentá de nuevo más tarde.'
  }
  requestUpdateCheck({ force: true })
}

function activateUpdate() {
  if (activating) return

  const worker = registration?.waiting || waitingWorker
  if (!worker || worker.state !== 'installed') {
    failActivation()
    return
  }

  activating = true
  setPrimaryBusy(true)
  activationTimer = window.setTimeout(failActivation, ACTIVATION_TIMEOUT)

  try {
    worker.postMessage({ type: 'SKIP_WAITING' })
  } catch (error) {
    failActivation()
  }
}

function handleControllerChange() {
  if (!navigator.serviceWorker.controller) return

  const wasControlled = hadController
  hadController = true
  if (!wasControlled) return

  if (activating) {
    reloadOnce()
    return
  }

  showReloadNotice()
}

function initUpdateNotice() {
  notice = document.querySelector('#pwa-update')
  noticeTitle = document.querySelector('#pwa-update-title')
  noticeNote = document.querySelector('#pwa-update-note')
  noticeStatus = document.querySelector('#pwa-update-status')
  updateNow = document.querySelector('#pwa-update-now')
  const updateLater = document.querySelector('#pwa-update-later')

  if (!notice) return

  window.addEventListener(UPDATE_AVAILABLE_EVENT, showUpdateNotice)
  updateNow?.addEventListener('click', () => {
    if (noticeMode === 'reload') {
      reloadOnce()
      return
    }
    activateUpdate()
  })
  updateLater?.addEventListener('click', hideNotice)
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
    if (
      (worker.state === 'activated' || worker.state === 'redundant') &&
      waitingWorker === worker
    ) {
      waitingWorker = null
    }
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

  hadController = Boolean(navigator.serviceWorker.controller)
  initUpdateNotice()

  navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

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
