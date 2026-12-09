# Recursos y licencias

## Recursos incluidos en el repositorio

| Recurso | Origen | Licencia |
|---|---|---|
| Modelos 3D (abdomen, instrumentos, quirófano, almohadilla) | Generados por código en este repositorio | Los del proyecto |
| Iconos de la interfaz (`src/components/ui/Icon.tsx`) | Trazados SVG dibujados para este proyecto | Los del proyecto |
| Iconos PWA, favicon, `apple-touch-icon` | Generados por script para este proyecto | Los del proyecto |
| Iluminación de entorno | `Lightformer` de drei, compuesto en tiempo de ejecución; no se descarga ningún HDRI | — |
| Textos educativos, preguntas y escenarios | Redacción original apoyada en las [referencias](REFERENCES.md) | Los del proyecto |
| Tipografía | Fuentes del sistema (SF Pro en Apple, Segoe UI en Windows, etc.); no se incluyen archivos de fuentes | — |

**No hay imágenes, modelos, texturas, sonidos ni fuentes de terceros en el repositorio.** La textura muscular se genera en un `canvas` durante la ejecución.

## Fuentes evaluadas y no utilizadas

- **NIH 3D** (<https://3d.nih.gov/>): cada modelo tiene su propia licencia. Ninguno se ha descargado, modificado ni redistribuido. Antes de incorporar uno, se debe verificar su licencia, añadir la atribución en esta tabla y documentar en [ANATOMY_MODEL.md](ANATOMY_MODEL.md) el cambio de precisión.

## Licencia del proyecto

El repositorio aún no declara una licencia. Hasta que su titular elija una (por ejemplo, MIT para el código y CC BY 4.0 para el contenido), se aplican los derechos de autor por defecto.

## Dependencias en tiempo de ejecución

| Paquete | Versión | Licencia |
|---|---|---|
| react, react-dom | 19.3.1 | MIT |
| react-router-dom | 7.18.7 | MIT |
| three | 0.187.0 | MIT |
| @react-three/fiber | 9.8.2 | MIT |
| @react-three/drei | 10.7.9 | MIT |
| camera-controls, three-stdlib, troika-three-text, maath (vía drei) | — | MIT |
| zustand | 5.1.0 | MIT |
| motion | 15.0.2 | MIT |
| idb | 8.0.4 | ISC |

Las herramientas de desarrollo (Vite, TypeScript, Tailwind CSS, Vitest, Playwright, ESLint, vite-plugin-pwa/Workbox) usan licencias MIT o Apache-2.0 y no forman parte del paquete publicado, salvo el *runtime* de Workbox que va en el service worker (MIT).
