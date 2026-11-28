# Guía de instalación y uso sin conexión

PulmoLab es una aplicación web progresiva (PWA). Se instala desde el navegador, sin tienda de aplicaciones ni cuenta. La **primera carga requiere conexión**; después funciona en modo avión.

## 1. Publicar la build

1. `npm install` y `npm run build`.
2. Copia el contenido de `dist/` a cualquier servidor estático con **HTTPS** (GitHub Pages, Netlify, un servidor propio…). Puede ir en una subruta: todas las rutas son relativas.
3. El servidor debe servir `sw.js` y `index.html` sin caché agresiva (por ejemplo `Cache-Control: no-cache`) para que las actualizaciones se detecten. El resto de archivos lleva hash en el nombre.
4. Tipos MIME recomendados: `.webmanifest` → `application/manifest+json`, `.glb` → `model/gltf-binary`.

Para probar en local: `npm run preview` (http://localhost:4173, los Service Workers funcionan en `localhost`).

## 2. iPhone y iPad (Safari, iOS/iPadOS 16.4 o posterior recomendado)

1. Abre la URL en **Safari** con conexión y espera a que cargue.
2. **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
3. Abre PulmoLab **desde el icono** una vez con conexión (la app instalada tiene su propio almacenamiento, distinto del de Safari).
4. En *Fuentes y validación → Instalación y offline* comprueba que «Recursos en caché» indica *listo para usar sin conexión*.
5. Activa el modo avión y vuelve a abrir la app para verificarlo.

Notas: en iOS solo Safari (o navegadores basados en WebKit) pueden instalar PWA. iOS puede borrar datos de webs no usadas durante semanas: **exporta copias de seguridad** (Mi progreso → Exportar).

## 3. Windows (Microsoft Edge o Google Chrome)

1. Abre la URL con conexión.
2. Pulsa el icono **Instalar** de la barra de direcciones (o menú ⋯ → *Aplicaciones* → *Instalar PulmoLab*).
3. La app se abre en su propia ventana y aparece en el menú Inicio; puede anclarse a la barra de tareas.
4. Comprueba el estado offline como en el paso 2.4.

## 4. Actualizaciones

- Cada build genera un Service Worker con un nombre de caché versionado (`pulmolab-<versión>-<hash>`).
- Cuando hay una versión nueva, aparece el aviso **«Nueva versión disponible»**; al pulsar *Actualizar ahora* se activa la nueva caché, se borra la anterior y se recarga. Las notas y el progreso (IndexedDB) se conservan.
- También puedes forzar la comprobación en *Instalación y offline → Buscar actualizaciones*.

## 5. Datos y respaldo

- Todo se guarda en el dispositivo (IndexedDB): notas, favoritos, progreso, tarjetas y ajustes. No se envía nada a ningún servidor.
- *Mi progreso → Exportar progreso y notas* descarga un archivo JSON. *Importar copia* lo valida y sustituye los datos actuales.
- *Solicitar almacenamiento persistente* pide al navegador que no libere los datos automáticamente (no todos los navegadores lo conceden).

## 6. Modo ligero

En *Ajustes* puedes elegir el atlas 2D por defecto (sin WebGL) y el nivel de detalle del modelo 3D (bajo ≈ 0,3 MB; alto ≈ 1,4 MB). En automático se usa 2D en móviles pequeños y el modelo detallado solo en dispositivos con recursos suficientes y sin ahorro de datos.
