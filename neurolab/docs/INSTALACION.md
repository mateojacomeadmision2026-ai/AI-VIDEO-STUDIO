# Instalación y despliegue

## 1. Construir

```bash
cd neurolab
npm install
npm run build
```

El resultado es la carpeta `dist/` (≈3,3 MB; ≈1,1 MB comprimida con gzip). Es un sitio estático.

## 2. Publicar

Requisitos para que funcione como PWA instalable y offline:

- Servir `dist/` por **HTTPS** (o `http://localhost` para pruebas). Los Service Workers no funcionan en `http://` remoto ni abriendo `index.html` como archivo.
- Cualquier servidor estático sirve (Nginx, Apache, GitHub Pages, Netlify, IIS…). No hace falta reescritura de rutas: la app usa rutas `#/…`.
- Puede publicarse en una subcarpeta (`https://ejemplo.org/neurolab/`): el `scope` y `start_url` del manifest son relativos (`./`), así que la app instalada queda confinada a su carpeta y no interfiere con otras apps del mismo dominio.
- Recomendado: `Cache-Control: no-cache` para `index.html` y `sw.js` (para detectar nuevas versiones); el resto puede cachearse.

Prueba local: `npm run serve` → <http://localhost:4173>.

## 3. Instalar

La **primera visita requiere conexión**: el Service Worker descarga y guarda todos los recursos (incluido el modelo 3D). Después la app funciona en modo avión.

### iPhone / iPad (Safari, iOS/iPadOS 16.4 o posterior recomendado)
1. Abre la URL en **Safari**.
2. Botón **Compartir** → **Añadir a pantalla de inicio** → Añadir.
3. Abre NeuroLab desde el icono una vez con conexión y espera el aviso «lista para usarse sin conexión».

### Windows (Microsoft Edge o Google Chrome)
1. Abre la URL.
2. Pulsa el icono **Instalar aplicación** de la barra de direcciones (o menú ⋯ → Aplicaciones → Instalar este sitio como aplicación).
3. NeuroLab aparece en el menú Inicio como aplicación independiente.

## 4. Datos y copias de seguridad

- Notas, favoritos, progreso y flashcards se guardan en IndexedDB **en ese navegador/dispositivo**. No se sincronizan.
- El navegador puede **borrar** estos datos (falta de espacio, Safari tras semanas sin uso, borrar datos del sitio). En **Ajustes → Copia de seguridad**:
  - *Exportar progreso y notas* descarga un JSON.
  - *Importar copia* lo restaura (modo Combinar o Reemplazar).
  - *Solicitar almacenamiento persistente* pide al navegador que no borre los datos (puede denegarse).

## 5. Actualizaciones

Al publicar una nueva versión, la app la detecta (al abrirla o cada hora) y muestra «Hay una nueva versión»: **Actualizar** activa el nuevo Service Worker, recarga y elimina las cachés de versiones anteriores. Los datos del usuario se conservan.

## 6. Modo ligero

En **Ajustes → Rendimiento**: *Modo 2D ligero* evita descargar/ejecutar el visor 3D; *Detalle del modelo 3D* permite forzar el nivel bajo en dispositivos modestos.
