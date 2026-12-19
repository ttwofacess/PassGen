export const STRENGTH_LEVELS = [
  { min: 0, label: 'Muy débil', color: 'var(--strength-very-weak)' },
  { min: 36, label: 'Débil', color: 'var(--strength-weak)' },
  { min: 60, label: 'Aceptable', color: 'var(--strength-acceptable)' },
  { min: 80, label: 'Fuerte', color: 'var(--strength-strong)' },
  { min: 110, label: 'Muy fuerte', color: 'var(--strength-very-strong)' }
]

// Suponemos un ataque offline con GPUs: 10.000 millones de intentos por segundo
const GUESSES_PER_SECOND = 1e10
const SECONDS_PER_YEAR = 31_557_600
const UNIVERSE_AGE_YEARS = 1.38e10

export function evaluateLevel(bits) {
  return STRENGTH_LEVELS.findLast(({ min }) => bits >= min) ?? STRENGTH_LEVELS[0]
}

function plural(value, unit) {
  const rounded = Math.round(value)
  return `${rounded} ${unit}${rounded === 1 ? '' : 's'}`
}

export function formatCrackTime(bits) {
  // De media, un atacante encuentra la clave tras probar la mitad de combinaciones
  const seconds = 2 ** (bits - 1) / GUESSES_PER_SECOND

  if (seconds < 1) return 'al instante'
  if (seconds < 60) return plural(seconds, 'segundo')
  if (seconds < 3600) return plural(seconds / 60, 'minuto')
  if (seconds < 86_400) return plural(seconds / 3600, 'hora')

  const years = seconds / SECONDS_PER_YEAR
  if (years < 1) return plural(seconds / 86_400, 'día')
  if (years > UNIVERSE_AGE_YEARS) return 'más que la edad del universo 🌌'

  const formatter = new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 1 })
  return `${formatter.format(years)} años`
}
