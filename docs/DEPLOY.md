# Despliegue

La app es un sitio estático: `npm run build` genera `dist/`. Como es una SPA con rutas del navegador (`/atlas`, `/suturas`...), el hosting debe reescribir cualquier ruta desconocida a `index.html`. El repositorio ya incluye esa configuración para Vercel (`vercel.json`) y Netlify (`public/_redirects`).

> Este repositorio **no se ha publicado** en ningún servicio. Los pasos siguientes debe ejecutarlos el titular con su propia cuenta.

## GitHub Pages (automático)

El workflow `.github/workflows/deploy-pages.yml` verifica la app (tipos, lint y pruebas), la compila con `BASE_PATH=/AI-VIDEO-STUDIO/` y la publica en `https://mateojacomeadmision2026-ai.github.io/AI-VIDEO-STUDIO/`.

1. El repositorio debe ser público (o tener un plan que permita Pages en repositorios privados).
2. En **Settings → Pages → Build and deployment → Source**, elegir **GitHub Actions** (una sola vez).
3. Fusionar los cambios en `main`. Cada *push* a `main` vuelve a publicar la app. También se puede lanzar a mano desde **Actions → Publicar en GitHub Pages → Run workflow**.

GitHub Pages no admite reescrituras, así que el workflow copia `index.html` como `404.html` para que rutas como `/AI-VIDEO-STUDIO/suturas` funcionen al recargar. La ruta base se aplica al router, al manifiesto y al service worker.

## Vercel

1. Importe el repositorio en Vercel.
2. *Framework preset:* Vite. *Build command:* `npm run build`. *Output directory:* `dist`.
3. Vercel sirve primero los archivos existentes; `vercel.json` reescribe el resto de rutas a `/index.html` y evita que se cacheen `sw.js` y el manifiesto.

Con la CLI: `npx vercel` (vista previa) o `npx vercel --prod`.

## Netlify

1. *Add new site → Import from Git.*
2. *Build command:* `npm run build`. *Publish directory:* `dist`.
3. `public/_redirects` (`/* /index.html 200`) se copia a `dist/` durante la compilación.

Con la CLI: `npx netlify deploy --dir=dist` y, para producción, `--prod`.

## Comprobaciones tras publicar

- Abrir una ruta profunda directamente (p. ej., `/suturas`) y recargar: no debe dar 404.
- En Chrome DevTools → *Application*, comprobar que el service worker está activo y el manifiesto es válido. Después, poner *Offline* y recargar.
- En iPhone o iPad: abrir el sitio en Safari, elegir *Compartir → Añadir a pantalla de inicio*, activar el modo avión y abrir la app.
- HTTPS es obligatorio para el service worker; Vercel y Netlify lo proporcionan.

## Actualizaciones

El service worker usa `autoUpdate`: tras desplegar una versión nueva, los clientes la descargan en segundo plano y la aplican en la siguiente carga. El progreso del usuario vive en IndexedDB y no se pierde al actualizar.
