const DISPLAY_MODES = ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay']

let initialized = false
let deferredPrompt = null
let installing = false
let installButton = null
let installStatus = null
let displayModeQueries = []

function isInstalled() {
  if (window.navigator.standalone === true) return true
  return DISPLAY_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)
}

function updateButton() {
  if (!installButton) return

  const visible = Boolean(deferredPrompt) && !installing && !isInstalled()
  installButton.hidden = !visible
  installButton.disabled = installing
}

function handleBeforeInstallPrompt(event) {
  event.preventDefault()
  deferredPrompt = event
  updateButton()
}

function handleAppInstalled() {
  deferredPrompt = null
  updateButton()
  if (installStatus) installStatus.textContent = 'Aplicación instalada.'
}

async function handleInstallClick() {
  if (!deferredPrompt || installing) return

  const promptEvent = deferredPrompt
  deferredPrompt = null
  installing = true
  updateButton()

  try {
    await promptEvent.prompt()
    await promptEvent.userChoice
  } catch (error) {
    console.warn('No se pudo abrir el instalador:', error)
    if (installStatus) {
      installStatus.textContent = 'No se pudo abrir el instalador. Probá desde el menú del navegador.'
    }
  } finally {
    installing = false
    updateButton()
  }
}

function watchDisplayMode() {
  displayModeQueries = DISPLAY_MODES.map((mode) => window.matchMedia(`(display-mode: ${mode})`))
  displayModeQueries.forEach((query) => query.addEventListener('change', updateButton))
}

export function initPwaInstall() {
  if (initialized) return
  initialized = true

  installButton = document.querySelector('#pwa-install')
  installStatus = document.querySelector('#pwa-install-status')
  if (!installButton) return

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  window.addEventListener('appinstalled', handleAppInstalled)
  installButton.addEventListener('click', handleInstallClick)
  watchDisplayMode()
  updateButton()
}
