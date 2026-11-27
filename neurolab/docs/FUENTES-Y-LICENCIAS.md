# Fuentes y licencias

**Resumen:** NeuroLab no contiene texto, imágenes, mallas ni datos copiados de terceros. Todo el contenido (texto, SVG, modelo 3D esquemático, iconos) es original del proyecto, redactado a partir de conocimiento anatómico general. Las fuentes de la lista se usaron como **criterio de referencia** o están **previstas** para el futuro; ninguna se ha importado.

Durante la construcción, el entorno **no pudo acceder** a la mayoría de los sitios (DNS/proxy bloqueados). Solo se leyó directamente la licencia de Z-Anatomy (README y `License.txt` del repositorio en GitHub). El resto queda marcado como *no verificado*.

| Fuente | Licencia declarada | Estado de verificación | Uso en NeuroLab |
|---|---|---|---|
| OpenStax, *Anatomy and Physiology 2e* | CC BY 4.0 (declaración habitual de OpenStax) | No verificada (sitio inaccesible) | Referencia conceptual; sin texto copiado. Las fichas citan la obra en general, no secciones concretas |
| FIPAT — TA2 / Terminologia Neuroanatomica | No verificada | No consultada (sitio inaccesible) | Criterio terminológico. **Los términos latinos se escribieron de memoria y están pendientes de cotejo** |
| BodyParts3D (DBCLS) | CC BY-SA 2.1 JP (según Z-Anatomy) | No verificada en la fuente original | Ninguno. Candidata a mallas reales |
| Z-Anatomy | **CC BY-SA 4.0** (incluye modelos de terceros con licencias propias, algunas **no comerciales**: CC BY-NC-SA 4.0, CC BY-NC 4.0) | **Verificada** en GitHub | Ninguno todavía. Si se importa: atribuir «BodyParts3D – DBCLS – CC BY-SA 2.1 JP» y «Z-Anatomy – CC BY-SA 4.0», redistribuir derivados bajo CC BY-SA y excluir los modelos NC si hay uso comercial |
| Human Reference Atlas (HuBMAP) | No verificada | No consultada | Ninguno |
| Open Anatomy Project | No verificada | No consultada | Ninguno |
| Histology Guide | No verificada; se asume no redistribuible | Restringida | Solo mención como recurso externo; **sin imágenes** |
| BlueLink (U. Michigan) | Solo con permiso | Restringida | Ninguno |

## Software incluido (servido localmente)

React y React DOM (MIT), Three.js (MIT), @react-three/fiber (MIT), idb (ISC), Workbox (MIT, generado en el Service Worker). Herramientas de desarrollo: Vite, TypeScript, Vitest, Playwright, axe-core (MPL-2.0, solo pruebas).

## Antes de importar cualquier recurso

1. Leer la licencia **en la fuente original** y guardar copia/URL y fecha.
2. Comprobar: uso comercial, obras derivadas, redistribución, *share-alike*, restricciones de uso con IA/aprendizaje automático.
3. Añadir la entrada a `src/data/sources.json` con `licenseStatus: "verificada"` y `imported: true`, y la atribución en la ficha y en `public/models/manifest.json`.
4. No marcar contenido como «revisado por experto» sin revisión real.
