import { generatePassword, generatePassphrase } from './js/generator.js'
import { renderPassword, renderStrength } from './js/render.js'
import { copyPassword } from './js/clipboard.js'
import { readPasswordOptions, readPassphraseOptions, syncOutputs, keepLastCharset } from './js/settings.js'

const $password = document.querySelector('.password')
const $regenerate = document.querySelector('#regenerate')
const $copy = document.querySelector('#copy')
const $tabs = document.querySelectorAll('.tabs button')
const $passwordOptions = document.querySelector('#password-options')
const $passphraseOptions = document.querySelector('#passphrase-options')
const $length = document.querySelector('#length')
const $lengthOutput = document.querySelector('#length-output')
const $words = document.querySelector('#words')
const $wordsOutput = document.querySelector('#words-output')
const $strengthLabel = document.querySelector('#strength-label')
const $bits = document.querySelector('#bits')
const $bar = document.querySelector('.bar div')
const $formula = document.querySelector('.formula')

let mode = 'password'

function generate() {
  const { password, bits, formula } = mode === 'password'
    ? generatePassword(readPasswordOptions())
    : generatePassphrase(readPassphraseOptions())

  renderPassword($password, password)
  renderStrength({ $strengthLabel, $bits, $bar, $formula }, bits, formula)
  $copy.dataset.value = password
}

document.querySelector('main').addEventListener('input', (event) => {
  const $input = event.target
  if (!$input.matches('input, select')) return

  keepLastCharset($input)
  syncOutputs({ $length, $lengthOutput, $words, $wordsOutput })
  generate()
})

$tabs.forEach(($tab) => {
  $tab.addEventListener('click', () => {
    mode = $tab.dataset.mode
    $tabs.forEach(($t) => $t.setAttribute('aria-selected', String($t === $tab)))
    $passwordOptions.hidden = mode !== 'password'
    $passphraseOptions.hidden = mode !== 'passphrase'
    generate()
  })
})

$regenerate.addEventListener('click', generate)
$copy.addEventListener('click', () => copyPassword($copy, $password))

syncOutputs({ $length, $lengthOutput, $words, $wordsOutput })
generate()

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { scope: './', updateViaCache: 'none' })
    .catch((error) => console.error('No se pudo registrar el service worker:', error))
}
