# Inventario de cobertura

Leyenda: **Implementado** = el contenido existe y sus referencias internas resuelven (comprobado automáticamente). **Verificado** = cubierto por comprobaciones automáticas de coherencia (Vitest y página *Validación*) o por pruebas e2e; **no** equivale a revisión experta. **Pendiente** = lo que falta.

La misma tabla se genera en vivo en la app: *Fuentes y validación → Cobertura*.

## 1. Temario científico

| Área | Tema | Implementado | Verificado | Pendiente |
|---|---|---|---|---|
| Vías | Nariz, cavidades nasales, cornetes | Fichas, diagrama sagital, lección | Referencias | Revisión experta |
| Vías | Senos paranasales | Ficha, diagrama | Referencias | Revisión experta |
| Vías | Faringe (naso/oro/laringo) | Ficha, diagrama | Referencias | Revisión experta |
| Vías | Laringe, cartílagos, pliegues vocales | 6 fichas, diagrama de laringe y glotis, lección avanzada | Referencias | Revisión experta |
| Vías | Tráquea y carina | Fichas, 3D, diagramas | Árbol bronquial | Revisión experta |
| Vías | Árbol bronquial | 30 fichas de vías bronquiales (principales, intermedio, lobares, lingular, 18 segmentarias), diagrama generado desde los datos, 3D | Padres, raíz, ciclos, lateralidad, generaciones, lóbulo de cada segmentario, 3/2 lobares, bronquio derecho más corto/ancho/vertical | Revisión experta |
| Vías | Bronquiolos y zona respiratoria | 4 fichas, diagrama del acino | Referencias | Revisión experta |
| Pulmones | Lóbulos y cisuras | 2 pulmones, 5 lóbulos, 3 cisuras, língula; 2D y 3D | 3/2 lóbulos, cisuras por lado, qué separa cada cisura, pertenencia y lateralidad | Revisión experta |
| Pulmones | Segmentos broncopulmonares y variantes | 18 fichas (10 D, 8 I con S1+2 y S7+8), mapa 2D, segmentación 3D aproximada | Códigos S1–S10 D, segmentos I, bidireccionalidad lóbulo↔segmento, lateralidad, S4–S5, centroides del modelo en el lóbulo correcto | Límites 3D reales |
| Pulmones | Hilio y raíces | Fichas hilio, raíz, ligamento pulmonar; diagrama de ambos hilios; 3D | Bronquio eparterial derecho sobre la arteria, arteria anterior a la derecha y superior a la izquierda, venas inferiores | Revisión experta |
| Pulmones | Pleuras y cavidad pleural | 5 fichas, diagrama coronal | Referencias | Revisión experta |
| Pulmones | Diafragma e intercostales | 5 fichas, diagrama animado, 3D | Cúpula derecha más alta | Revisión experta |
| Pulmones | Irrigación pulmonar y bronquial | 7 fichas, diagrama de circulaciones, 3D | Circulación asignada a cada vaso | Revisión experta |
| Pulmones | Drenaje linfático | 2 fichas, diagrama hiliar | Referencias | Sin capa linfática en 3D |
| Pulmones | Inervación | 3 fichas | Referencias | Sin nervios en 3D |
| Micro/fisio | Epitelios respiratorios | Ficha, lección de histología | Referencias | Sin microfotografías |
| Micro/fisio | Neumocitos, surfactante, barrera | 6 fichas, diagrama | Referencias | Revisión experta |
| Micro/fisio | Ventilación, presiones, distensibilidad | Lección, laboratorio | Unitarias: VT ≈ 500 mL, Ppl −5/−7,5, signo de Palv, efecto de C | — |
| Micro/fisio | Volúmenes y capacidades | Lección, laboratorio | Sumas, CPT = CV + VR, CV ≠ VR, medibilidad, unidades mL, espirograma entre VR y CPT | — |
| Micro/fisio | Difusión | Lección, laboratorio | Fick, equilibrio capilar | — |
| Micro/fisio | Perfusión y V/Q | Lección, laboratorio | Unidad normal, shunt, espacio muerto, monotonía, O2 vs shunt | — |
| Micro/fisio | Transporte O2/CO2 | Lección, laboratorio | P50, S(40), S(100), monotonía, inversa, desplazamientos, CaO2, fracciones CO2 | — |
| Micro/fisio | Control respiratorio | 2 fichas, diagrama, lección | Referencias | — |
| Micro/fisio | Ácido–base | Laboratorio, lección | Henderson–Hasselbalch, patrones, Winter | — |
| Desarrollo/clínica | Desarrollo y maduración alveolar | Lección, campos de embriología | Referencias | Diagrama de fases |
| Desarrollo/clínica | Asma, neumonía, EPOC, neumotórax, V/Q | Lección clínica, 5 casos, preajustes en laboratorios | Referencias | Revisión clínica |

## 2. Fichas y exploración

| Requisito | Estado |
|---|---|
| Ficha por segmento | Implementado (18) |
| Ficha por rama bronquial | Implementado (tráquea, 2 principales, intermedio, 5 lobares, lingular, 18 segmentarios, carina) |
| Ficha por lóbulo | Implementado (5) |
| Ficha por músculo | Implementado (diafragma, intercostales externos, internos/íntimos, accesorios, espiratorios) |
| Ficha por estructura alveolar | Implementado (alvéolo, neumocitos I/II, macrófago, surfactante, barrera, acino, conductos/sacos) |
| Circulación pulmonar vs bronquial | Implementado y validado |
| Relaciones hiliares, lateralidad | Implementado y validado |
| Variantes de segmentación | Implementado (S1+2, S7+8, 8–10 segmentos; cisuras incompletas; venas) |

## 3. Laboratorios

| Laboratorio | Estado |
|---|---|
| Inspiración/espiración con diafragma y caja torácica | Implementado (animado, presiones, neumotórax) |
| Espirometría didáctica | Implementado, con aviso de no diagnóstico (e2e) |
| Difusión alveolar | Implementado |
| Transporte gaseoso y curva de la Hb | Implementado |
| Modelo V/Q con supuestos visibles | Implementado |
| Ácido–base (extra) | Implementado |

## 4. Arquitectura y experiencia

| Requisito | Estado |
|---|---|
| React + TypeScript + Vite | Hecho |
| Three.js + React Three Fiber | Hecho (carga diferida) |
| GLB/glTF optimizado | 2 LOD generados por script (0,3 / 1,4 MB). Sin compresión Draco/meshopt (evita descodificadores externos). |
| Blender para preparación de mallas | **Pendiente**: Blender no disponible; sustituido por script procedural reproducible. |
| SVG, JSON local, IndexedDB | Hecho |
| PWA: manifest, icono, scope, caché versionada | Hecho (e2e: modo avión y actualización) |
| Modo 2D ligero, carga progresiva, niveles de detalle | Hecho |
| Modo claro/oscuro, accesibilidad, táctil, búsqueda, navegación adaptable | Hecho (axe sin infracciones graves en 15 páginas; objetivos ≥ 44 px) |
| Flashcards SRS, MCQ, identificación, casos, notas, favoritos, progreso, imprimible, tutor offline | Hecho |
| Respaldo (exportar/importar) | Hecho (unitarias + e2e) |
| Revisión experta | **Pendiente** |
