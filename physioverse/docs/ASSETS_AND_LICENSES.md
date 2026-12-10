# Recursos y licencias

## Recursos 3D
- **Modelo anatómico**: generado por código propio de este proyecto (sin activos de terceros). No requiere atribución externa.
- **Texturas**: mapas normales generados en tiempo de ejecución en `<canvas>` (propios).
- **Iluminación**: entorno generado con `Lightformer` de Drei (sin HDRI descargados).
- **Iconos**: SVG propios (`src/design-system/Icon.tsx`); iconos PWA generados desde `public/favicon.svg`.

## Activos anatómicos reutilizables evaluados (no incluidos)
| Recurso | Licencia | Estado |
|---|---|---|
| BodyParts3D (DBCLS) | CC BY-SA 2.1 JP | No incluido: el host de descarga no era accesible desde el entorno de desarrollo. Requiere atribución y compartir-igual. |
| Z-Anatomy | CC BY-SA 4.0 (derivado de BodyParts3D) | No incluido. Mismas obligaciones. |
Antes de integrar cualquier activo, verifique la licencia vigente, la atribución exigida y el efecto de compartir-igual sobre la distribución.

## Dependencias (todas de código abierto)
React, React DOM, React Router (MIT) · Three.js (MIT) · @react-three/fiber, @react-three/drei (MIT) · Zustand (MIT) · idb (ISC) · Tailwind CSS (MIT) · vite-plugin-pwa, Workbox (MIT) · Vite, Vitest (MIT) · Playwright (Apache-2.0) · @axe-core/playwright (MPL-2.0).

## Instrumentos de evaluación
| Instrumento | Tratamiento |
|---|---|
| Escala numérica del dolor | Reproducida (uso libre) |
| Borg RPE / CR10 | Solo rango numérico y descripción; descriptores con derechos de autor no reproducidos |
| TUG, 6MWT | Procedimientos publicados descritos con referencia |
| Valoración muscular 0–5 | Criterios generales de uso común |
| Escala de Berg, DASH, LEFS | Solo descritos; no se reproducen ítems |

## Paleta de gráficas
Instancia de referencia validada para daltonismo (tres primeras ranuras: azul, naranja, aguamarina) con pasos distintos para claro y oscuro.
