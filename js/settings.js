import { CHARSETS } from './constants.js'
import { buildPools } from './generator.js'

export function readPasswordOptions() {
  const length = Number(document.querySelector('#length').value)
  const avoidAmbiguous = document.querySelector('#ambiguous').checked
  const charsetNames = Object.keys(CHARSETS)
    .filter((name) => document.querySelector(`#${name}`).checked)
  const pools = buildPools(charsetNames, avoidAmbiguous)

  return { length, pools }
}

export function readPassphraseOptions() {
  const count = Number(document.querySelector('#words').value)
  const separator = document.querySelector('#separator').value
  const capitalize = document.querySelector('#capitalize').checked
  const addNumber = document.querySelector('#add-number').checked

  return { count, separator, capitalize, addNumber }
}

export function syncOutputs({ $length, $lengthOutput, $words, $wordsOutput }) {
  $lengthOutput.textContent = $length.value
  $wordsOutput.textContent = $words.value
}

export function keepLastCharset($input) {
  // No dejamos desmarcar el último conjunto de caracteres:
  // sin alfabeto no se puede generar nada
  const isLastCharset = $input.matches('.charset') &&
    document.querySelectorAll('.charset:checked').length === 0
  if (isLastCharset) $input.checked = true
  return isLastCharset
}
