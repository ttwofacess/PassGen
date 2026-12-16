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
    const $separator = document.querySelector('#separator')
    const $strengthLabel = document.querySelector('#strength-label')
    const $bits = document.querySelector('#bits')
    const $bar = document.querySelector('.bar div')
    const $formula = document.querySelector('.formula')

    // CONSTANTES
    const CHARSETS = {
      upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      lower: 'abcdefghijklmnopqrstuvwxyz',
      numbers: '0123456789',
      symbols: '!@#$%^&*()-_=+[]{};:,.<>?/~'
    }

    // Caracteres que se confunden fácilmente al leerlos o dictarlos
    const AMBIGUOUS = new Set('Il1O0o')

    // Lista corta de palabras (sin tildes para que sean fáciles de teclear).
    // Las listas "de verdad" como la de la EFF tienen 7776 palabras
    const WORDS = [...new Set(`
      agua abeja abrazo aceite acero actor ajedrez alba alegre almendra alto amigo
      ancla anillo antena arena armario arroz astro atlas avena azul bailar ballena
      banco barco barro bosque botella brisa bruma burbuja caballo cabra cacao cadena
      calor cama camino campana canela canoa cantar caracol carta castillo cebra cena
      cereza cielo cine circo ciudad clavo cobre cohete collar cometa conejo copa
      coral corona cuerda cueva dardo desierto diente ducha duende eco elefante enano
      escoba espada espejo estrella faro fiesta flecha flor foca fresa fruta fuego
      fuente galleta gato gigante globo gorila gota grano grillo guitarra hada harina
      helado hierba hielo hoja hormiga hueso huevo humo isla jirafa joya juego junco
      koala lago lana leche lechuza libro llave lluvia lobo loro luna madera maleta
      mango manzana mapa mar marco martillo medusa mesa miel molino moneda mosca mundo
      museo naranja nave niebla nieve nube nuez oasis ola olivo oro oso oveja paloma
      pan panda papel parque pasta pato peine pelota perla perro pez piano piedra
      pimienta pino pirata planeta plata playa pluma pollo puente puerta pulpo queso
      radio rana rayo reloj roble roca rosa rueda sal salsa selva semilla serpiente
      silla sol sombra sopa tambor taza tejado tigre tijera tierra tomate tormenta
      toro torre tortuga trigo trueno tren tubo uva vaca valle vela ventana verde
      viento yate yogur zapato zorro cactus chispa chocolate cangrejo calabaza bufanda
      bombilla bicicleta barca abanico aguja ardilla bandera bigote bolsa burro camello
      canguro cerdo cisne cuchara dinosaurio erizo gallina granja hamaca jarra lagarto
      linterna mochila nido nutria paraguas patata pepino raqueta sirena trompeta
      unicornio vaso velero zanahoria
    `.trim().split(/\s+/))]

    const STRENGTH_LEVELS = [
      { min: 0, label: 'Muy débil', color: '#ef4444' },
      { min: 36, label: 'Débil', color: '#f97316' },
      { min: 60, label: 'Aceptable', color: '#eab308' },
      { min: 80, label: 'Fuerte', color: '#22c55e' },
      { min: 110, label: 'Muy fuerte', color: '#10b981' }
    ]

    // Suponemos un ataque offline con GPUs: 10.000 millones de intentos por segundo
    const GUESSES_PER_SECOND = 1e10
    const SECONDS_PER_YEAR = 31_557_600
    const UNIVERSE_AGE_YEARS = 1.38e10

    let mode = 'password'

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
    function secureRandomInt(max) {
      const limit = Math.floor(2 ** 32 / max) * max
      const buffer = new Uint32Array(1)

      do {
        crypto.getRandomValues(buffer)
      } while (buffer[0] >= limit)

      return buffer[0] % max
    }

    function pick(list) {
      return list[secureRandomInt(list.length)]
    }

    // Fisher-Yates con números aleatorios seguros
    function secureShuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1)
        const temp = array[i]
        array[i] = array[j]
        array[j] = temp
      }
      return array
    }

    function getPools() {
      const avoidAmbiguous = document.querySelector('#ambiguous').checked

      return Object.keys(CHARSETS)
        .filter((name) => document.querySelector(`#${name}`).checked)
        .map((name) => [...CHARSETS[name]].filter((char) => !avoidAmbiguous || !AMBIGUOUS.has(char)))
    }

    function generatePassword() {
      const length = Number($length.value)
      const pools = getPools()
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

    function generatePassphrase() {
      const count = Number($words.value)
      const separator = $separator.value
      const capitalize = document.querySelector('#capitalize').checked
      const addNumber = document.querySelector('#add-number').checked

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

    function plural(value, unit) {
      const rounded = Math.round(value)
      return `${rounded} ${unit}${rounded === 1 ? '' : 's'}`
    }

    function formatCrackTime(bits) {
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

    function renderPassword(password) {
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

    function renderStrength(bits, formula) {
      const level = STRENGTH_LEVELS.findLast(({ min }) => bits >= min) ?? STRENGTH_LEVELS[0]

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

    function generate() {
      const { password, bits, formula } = mode === 'password'
        ? generatePassword()
        : generatePassphrase()

      renderPassword(password)
      renderStrength(bits, formula)
      $copy.dataset.value = password
    }

    // COPIAR
    async function copyPassword() {
      const value = $copy.dataset.value

      try {
        // La Clipboard API es asíncrona y solo funciona en contextos seguros (HTTPS o localhost)
        await navigator.clipboard.writeText(value)
      } catch {
        // Plan B: seleccionar el texto y usar el antiguo execCommand
        const selection = window.getSelection()
        selection.selectAllChildren($password)
        const copied = document.execCommand('copy')
        if (!copied) {
          showCopyFeedback('Selecciónala y copia', false)
          return
        }
      }

      showCopyFeedback('¡Copiada! ✓', true)
    }

    let copyTimeoutId = null

    function showCopyFeedback(text, success) {
      $copy.textContent = text
      $copy.classList.toggle('is-copied', success)
      clearTimeout(copyTimeoutId)
      copyTimeoutId = setTimeout(() => {
        $copy.textContent = 'Copiar'
        $copy.classList.remove('is-copied')
      }, 1600)
    }

    // EVENTOS
    function syncOutputs() {
      $lengthOutput.textContent = $length.value
      $wordsOutput.textContent = $words.value
    }

    document.querySelector('main').addEventListener('input', (event) => {
      const $input = event.target
      if (!$input.matches('input, select')) return

      // No dejamos desmarcar el último conjunto de caracteres:
      // sin alfabeto no se puede generar nada
      const isLastCharset = $input.matches('.charset') &&
        document.querySelectorAll('.charset:checked').length === 0
      if (isLastCharset) $input.checked = true

      syncOutputs()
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
    $copy.addEventListener('click', copyPassword)

    syncOutputs()
    generate()
