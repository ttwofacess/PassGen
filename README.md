# PassGen 🔐

Generador local de contraseñas y frases de contraseña seguras. **Funciona sin conexión.**

## Por qué PassGen

- **Gratuito para siempre.** Sin planes premium, sin créditos, sin cuenta de usuario. Todo el generador es libre y abierto.
- **Cero rastreadores.** Sin analytics, sin telemetría, sin píxeles, sin beacons. Nunca se envía nada a ningún servidor.
- **Privacidad por diseño.** Todo se calcula en tu navegador. Las contraseñas generadas no se guardan en ningún lado — solo se usa `localStorage` para recordar el tema visual (claro/oscuro).
- **Instalable como app.** Al instalarla queda como aplicación independiente en tu dispositivo y funciona 100% offline. Tus contraseñas nunca salen de tu máquina.
- **Gratuito y sin dependencias.** Cero librerías, cero frameworks, cero build. HTML, CSS y JavaScript vanilla puro.

## Fortaleza criptográfica

PassGen usa **`crypto.getRandomValues`** con *rejection sampling* — el mismo generador aleatorio criptográfico del navegador — nunca `Math.random()`, que no es seguro para contraseñas.

### Modo "Contraseña"

| Opción | Detalle |
|---|---|
| Longitud | 4 a 64 caracteres (default: 16) |
| Mayúsculas `A-Z` | opcional |
| Minúsculas `a-z` | opcional |
| Números `0-9` | opcional |
| Símbolos | 27 caracteres `!@#$%^&*()-_=+[]{};:,.<>?/~` |
| Evitar ambiguos | descarta `Il1O0o` |

Con los 4 conjuntos activos el alfabeto tiene **89 símbolos** → una contraseña de 16 caracteres alcanza **≈ 103 bits de entropía**. El generador garantiza al menos un carácter de cada tipo seleccionado, y luego aplica un **Fisher-Yates seguro** para que esa garantía no deje patrones al inicio.

### Modo "Frase de contraseña"

| Opción | Detalle |
|---|---|
| Palabras | 3 a 10 (default: 6) |
| Primera letra en mayúscula | opcional |
| Añadir un número | opcional (10–99) |
| Separador | `-` `.` `_` espacio |

Usa una lista curada de **259 palabras en español**. Con 6 palabras por defecto: **≈ 54 bits de entropía**.

### Medición de fortaleza

La barra de fortaleza calcula la entropía real (`bits = longitud × log₂(alfabeto)`) y estima el tiempo de crack con un ataque offline de GPU a 10.000 millones de intentos/s. Superado cierto umbral muestra *"más que la edad del universo 🌌"*.

## PWA — Instálala y usala offline

PassGen es una Progressive Web App completa:

- **Service worker** con precache del app shell completo (29 recursos) y estrategia *cache-first*.
- **Offline-first real**: después de la primera visita se abre sin conexión.
- **Botón "Instalar app"** automático en Chrome/Edge (desktop y Android). En iOS: *Compartir → Añadir a pantalla de inicio*.
- **Actualizaciones transparentes**: aviso de nueva versión con opciones "Actualizar ahora" / "Más tarde", sin recargas sorpresivas.

## Temas

Modo oscuro (por defecto) y claro, con *flash prevention* aplicado antes del primer paint y persistencia en `localStorage`.

## Accesibilidad

- HTML semántico con `lang="es"`.
- Labels asociados, `aria-live` en resultados, `role="status"` en avisos.
- Foco visible, contraste AA, `prefers-reduced-motion` respetado.

## Desarrollo

Requiere un servidor HTTP (los ES modules no cargan por `file://`):

```bash
python3 -m http.server
```

No hay build, no hay dependencias, no hay `npm`. Abrí `http://localhost:8000` y listo.

### Estructura

```
├── index.html            # entrypoint
├── app.js                # orquestador (ES module)
├── manifest.webmanifest  # manifest PWA
├── sw.js                 # service worker
├── sw-version.js         # versión del cache
├── _headers              # cache-control para deploy
├── css/                  # estilos por componente (base, card, tabs, output, strength, options, pwa-*, theme)
├── js/                   # módulos: constants, random, generator, strength, render, clipboard, settings, theme, pwa-install, pwa-updates
└── icons/                # SVG fuente + PNGs (192, 512, maskable, apple-touch)
```

### Convención de versiones

El nombre del cache sigue `AAAA.MM.DD-N` en `sw-version.js`. Para liberar: bump de versión + commit.

## Licencia

Sin licencia definida todavía.
