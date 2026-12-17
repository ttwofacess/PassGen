// ¿Por qué no Math.random()?
// Math.random es un generador PSEUDOaleatorio pensado para juegos y
// simulaciones: es rápido pero predecible. Con suficientes salidas se
// puede deducir su estado interno y adivinar los siguientes valores.
// crypto.getRandomValues usa la fuente de entropía del sistema operativo
// y es criptográficamente seguro.
//
// Además evitamos el SESGO DEL MÓDULO: si hacemos `valor % max` con un
// valor entre 0 y 2³² - 1, los primeros restos salen un poquito más
// a menudo (2³² no es múltiplo de max). Con "rejection sampling"
// descartamos los valores de la última vuelta incompleta y repetimos.
export function secureRandomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max
  const buffer = new Uint32Array(1)

  do {
    crypto.getRandomValues(buffer)
  } while (buffer[0] >= limit)

  return buffer[0] % max
}

export function pick(list) {
  return list[secureRandomInt(list.length)]
}

// Fisher-Yates con números aleatorios seguros
export function secureShuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1)
    const temp = array[i]
    array[i] = array[j]
    array[j] = temp
  }
  return array
}
