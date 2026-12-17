export const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?/~'
}

// Caracteres que se confunden fácilmente al leerlos o dictarlos
export const AMBIGUOUS = new Set('Il1O0o')

// Lista corta de palabras (sin tildes para que sean fáciles de teclear).
// Las listas "de verdad" como la de la EFF tienen 7776 palabras
export const WORDS = [...new Set(`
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
