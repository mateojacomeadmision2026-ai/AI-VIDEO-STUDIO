# Despliegue

La app es estática: basta con publicar `dist/` tras `npm run build`. Las rutas son de tipo SPA y necesitan reescritura a `index.html`.

## GitHub Pages (configurado en este repositorio)
`.github/workflows/deploy-pages.yml` compila SURGEON X (raíz) y PHYSIOVERSE Ω con `BASE_PATH=/<repo>/physioverse/`, los combina y publica al hacer *push* a `main`. Como GitHub Pages no reescribe rutas, el `404.html` redirige las rutas profundas de `/physioverse/` a la app con `?redirect=`, que `src/main.tsx` restaura. Requiere *Settings → Pages → Source: GitHub Actions*.
URL resultante (una vez fusionado en `main` y desplegado): `https://<usuario>.github.io/<repo>/physioverse/`.

## Cloudflare Pages
- Directorio raíz: `physioverse` · Comando: `npm run build` · Salida: `dist`.
- `public/_redirects` ya incluye `/* /index.html 200`.

## Netlify
- Base: `physioverse` · Build: `npm run build` · Publish: `physioverse/dist`. Usa el mismo `_redirects`.

## Vercel
- Root Directory: `physioverse`. `vercel.json` define build, salida, reescrituras y cabeceras de caché (sin caché para `sw.js`).

## Ruta base personalizada
`BASE_PATH=/mi/ruta/ npm run build` ajusta enlaces, manifest y service worker.

## PWA
Manifest, iconos (192/512/maskable y apple-touch), `offline.html` y precaché de 52 recursos. Verificado: tras la primera visita, las secciones funcionan sin conexión (prueba manual automatizada con Playwright y modo offline).
