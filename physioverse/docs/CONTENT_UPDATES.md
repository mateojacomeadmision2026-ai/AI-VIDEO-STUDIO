# Revisión y actualización de contenidos

1. **Referencias**: añadir o editar en `src/data/references.ts`. Actualizar `reviewed` (AAAA-MM) y `verified`. Para artículos indexados, comprobar DOI/PMID en PubMed y marcar `verified: 'pubmed'`.
2. **Estructuras**: músculos en `src/data/anatomy/muscles.ts`, el resto en `structures.ts`. Para que aparezcan en 3D, añadir su geometría en `src/anatomy/model/skeleton.ts` (rígidas) o `softTissue.ts` (deformables) con el mismo `id`.
3. **Especialidades**: añadir un objeto en `src/data/specialties.ts` (las páginas, la búsqueda y el catálogo se generan solos). Ajustar `depth` con honestidad.
4. **Ejercicios**: `src/data/exercises.ts`, con animación por fotogramas clave sobre los DOF de `rig.ts`.
5. **Preguntas**: redactadas en `WRITTEN` (`src/data/academy.ts`); las generadas se derivan solas de las fichas musculares.
6. Ejecutar `npm run verify`: la prueba de integridad rechaza ids inexistentes, referencias no registradas, DOF inválidos, casos sin la marca «ficticio» y preguntas mal formadas.
7. Registrar el cambio en `docs/PROGRESS.md`.
