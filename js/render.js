import { evaluateLevel, formatCrackTime } from './strength.js'

export function renderPassword($password, password) {
  // Construimos nodos en lugar de usar innerHTML: la contraseña puede
  // contener < > & y no queremos que se interprete como HTML
  const fragment = document.createDocumentFragment()

  for (const char of password) {
    const $span = document.createElement('span')
    $span.textContent = char
    if (/\d/.test(char)) $span.className = 'digit'
    else if (!/[a-z]/i.test(char)) $span.className = 'symbol'
    fragment.append($span)
  }

  $password.replaceChildren(fragment)
}

export function renderStrength({ $strengthLabel, $bits, $bar, $formula }, bits, formula) {
  const level = evaluateLevel(bits)

  document.body.style.setProperty('--strength', level.color)
  $strengthLabel.textContent = level.label
  $bits.textContent = `${Math.round(bits)} bits de entropía`
  $bar.style.width = `${Math.min(100, (bits / 128) * 100)}%`
  $formula.innerHTML = `
    <code>${formula} ≈ ${bits.toFixed(1)} bits</code><br>
    Tiempo medio para adivinarla a 10.000 millones de intentos/s:
    <strong>${formatCrackTime(bits)}</strong>
  `
}
