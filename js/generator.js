import { CHARSETS, AMBIGUOUS, WORDS } from './constants.js'
import { pick, secureRandomInt, secureShuffle } from './random.js'

export function buildPools(charsetNames, avoidAmbiguous) {
  return charsetNames.map((name) =>
    [...CHARSETS[name]].filter((char) => !avoidAmbiguous || !AMBIGUOUS.has(char))
  )
}

export function generatePassword({ length, pools }) {
  const alphabet = pools.flat()

  // Garantizamos al menos un carácter de cada conjunto elegido...
  const chars = pools.map((pool) => pick(pool))

  // ...rellenamos el resto con el alfabeto completo...
  while (chars.length < length) chars.push(pick(alphabet))

  // ...y barajamos para que los caracteres garantizados no estén siempre al principio
  const password = secureShuffle(chars).slice(0, length).join('')

  // Entropía = longitud × log2(tamaño del alfabeto).
  // (Garantizar un carácter de cada tipo la reduce un pelín, es despreciable)
  const bits = length * Math.log2(alphabet.length)
  const formula = `${length} caracteres × log₂(${alphabet.length} símbolos posibles)`

  return { password, bits, formula }
}

export function generatePassphrase({ count, separator, capitalize, addNumber }) {
  const words = Array.from({ length: count }, () => {
    const word = pick(WORDS)
    return capitalize ? word[0].toUpperCase() + word.slice(1) : word
  })

  // Cada palabra aporta log2(tamaño de la lista) bits.
  // Poner mayúsculas o elegir separador NO añade entropía: es predecible
  let bits = count * Math.log2(WORDS.length)
  let formula = `${count} palabras × log₂(${WORDS.length} palabras en la lista)`

  if (addNumber) {
    words.push(String(10 + secureRandomInt(90)))
    bits += Math.log2(90)
    formula += ' + log₂(90) del número'
  }

  return { password: words.join(separator), bits, formula }
}
