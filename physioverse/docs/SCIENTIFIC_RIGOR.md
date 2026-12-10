# Rigor científico y transparencia

## Referencias
- `src/data/references.ts`: 66 fuentes reales. **49 artículos se verificaron contra PubMed** (PMID y DOI resueltos mediante la API de PubMed el 2026-12-09; 2 metadatos se contrastaron además por título y autores).
- 13 libros o documentos institucionales se identifican por editorial o URL oficial (`verified: 'catalogo'`).
- 4 referencias clásicas no pudieron resolverse automáticamente y se marcan como **pendientes de verificación** en la interfaz: Inman et al. 1944, Seddon 1943, Berg et al. 1989 y Logerstedt et al. 2018 (meniscos).
- Los resúmenes son redacciones originales; no se copian abstracts.
- La prueba `content.test.ts` impide citar una referencia inexistente desde cualquier contenido.

## Etiquetas de naturaleza de los datos
La interfaz distingue en cada lugar relevante: «Simulación didáctica», «Modelo mecánico (con supuestos)», «Valor de referencia publicado», «Activación ilustrativa (no EMG)» y «Medición del usuario (educativa)».

## Decisiones concretas
- **Rangos articulares**: valores AAOS en Norkin y White (2016), usados como límites del modelo; se indica que varían entre fuentes y personas.
- **Marcha**: curvas didácticas construidas por interpolación monótona de valores aproximados descritos por Perry y Burnfield (2010). No hay dataset experimental (los repositorios públicos de datos de marcha no eran accesibles desde el entorno de desarrollo). Los patrones alterados se etiquetan como simulaciones educativas.
- **Fuerzas**: equilibrio estático plano con parámetros antropométricos de Winter (2009); se muestran ecuaciones, supuestos y limitaciones. Verificado con pruebas numéricas.
- **Centro de masa**: modelo de 14 segmentos con fracciones de masa de Winter; en bipedestación da ~57 % de la estatura (prueba automatizada).
- **6MWT**: ecuaciones de Enright y Sherrill (1998) con advertencia de población (40–80 años, EE. UU.).
- **Escalas con derechos de autor** (Borg, Berg, DASH, LEFS): se describen sin reproducir su texto.
- **Sin puntos de corte inventados**: TUG, apoyo monopodal y escalas no se interpretan automáticamente.
- **Dosificaciones**: siempre «ejemplo educativo», nunca prescripción.
- **Lesiones**: sin cronogramas universales de recuperación; progresión por criterios.
- **Casos**: completamente ficticios; la evolución es «simulada» y no predice resultados.
