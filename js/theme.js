// El script temprano de index.html aplica el tema con estos mismos valores
const STORAGE_KEY = 'passgen-theme'
const DEFAULT_THEME = 'dark'
const THEMES = ['dark', 'light']

const META = {
  dark: { color: '#09090f', statusBar: 'black' },
  light: { color: '#f4f3fb', statusBar: 'default' },
}

const TOGGLE = {
  dark: { icon: '☀', label: 'Cambiar a claro', state: 'Tema oscuro activo.' },
  light: { icon: '☾', label: 'Cambiar a oscuro', state: 'Tema claro activo.' },
}

let currentTheme = DEFAULT_THEME
let toggleButton = null
let iconElement = null
let labelElement = null
let stateElement = null

function isValidTheme(value) {
  return THEMES.includes(value)
}

function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isValidTheme(value) ? value : null
  } catch {
    return null
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Sin almacenamiento: el cambio se mantiene durante la sesión
  }
}

function updateMeta(theme) {
  const { color, statusBar } = META[theme]
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    ?.setAttribute('content', statusBar)
}

function updateToggle(theme) {
  if (!toggleButton) return
  const { icon, label, state } = TOGGLE[theme]
  if (iconElement) iconElement.textContent = icon
  if (labelElement) labelElement.textContent = label
  if (stateElement) stateElement.textContent = state
}

function applyTheme(theme) {
  currentTheme = theme
  document.documentElement.dataset.theme = theme
  updateMeta(theme)
  updateToggle(theme)
}

function handleToggle() {
  const next = currentTheme === 'light' ? 'dark' : 'light'
  applyTheme(next)
  saveTheme(next)
}

export function initTheme() {
  toggleButton = document.querySelector('#theme-toggle')
  iconElement = toggleButton?.querySelector('.theme-toggle-icon') ?? null
  labelElement = toggleButton?.querySelector('.theme-toggle-label') ?? null
  stateElement = toggleButton?.querySelector('.theme-toggle-state') ?? null

  const earlyTheme = document.documentElement.dataset.theme
  const theme = readStoredTheme() ?? (isValidTheme(earlyTheme) ? earlyTheme : DEFAULT_THEME)
  applyTheme(theme)

  toggleButton?.addEventListener('click', handleToggle)
}
