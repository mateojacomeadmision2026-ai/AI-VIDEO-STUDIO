# Guía de usuario

La barra superior tiene siete secciones, accesibles también con **Alt + 1 … 7**.

## 1. Inicio
Resumen del contenido, recomendaciones de estudio calculadas con reglas a partir de tu progreso (repasos pendientes, errores frecuentes, recorridos sin terminar, sistemas poco explorados), las últimas estructuras consultadas y accesos directos a cada sistema corporal.

## 2. Atlas 3D

**Visor (centro)**

| Acción | Ratón / teclado |
|---|---|
| Seleccionar una estructura | Clic |
| Rotar | Arrastrar con el botón izquierdo |
| Zoom (hacia el cursor) | Rueda |
| Desplazar | Arrastrar con el botón derecho |
| Vistas anterior, posterior, lateral D/I, superior, inferior | Teclas **1–6** o barra vertical derecha |
| Restablecer la cámara | **R** |
| Ocultar / mostrar la selección | **H** |
| Aislar la selección | **I** |
| Encuadrar la selección | **F** |
| Atenuar todo lo demás | **G** |
| Etiquetas | **L** |
| Quitar aislamiento o selección | **Esc** |
| Buscar | **Ctrl + K** |

La barra inferior tiene además *Mostrar todo*, *Modo práctica* (oculta los nombres para autoevaluarte) y *Capturar imagen*. La captura se guarda en `Documentos\CORPUS 3D\Capturas`.

**Panel izquierdo**
- **Buscar**: en español, inglés o latín, también por sinónimos («peroné», «omóplato»). *Intro* abre el primer resultado y enfoca la cámara en él.
- **Sistemas**: casilla de visibilidad, opacidad (por ejemplo, la piel al 35 %) y clic en el nombre para ver sólo ese sistema. Debajo está el **árbol jerárquico** Región → Estructura, con los pares derecho/izquierdo agrupados (botones D e I).
- **Regiones**: filtra el modelo por cabeza, cuello, tórax, abdomen, pelvis, espalda o miembros, y encuadra la región.
- **Lo mío**: favoritos, pendientes de repaso, historial de la sesión y lista de estructuras ocultas.

**Panel derecho (ficha)**: nombre en español, latín e inglés, identificador FMA, sistema, región y lado. Botones: favorito, marcar como pendiente de repaso, encuadrar, ocultar, aislar, atenuar el resto, ir a la estructura contralateral y preguntar al tutor. Debajo aparecen la ficha (campos según el tipo: hueso, músculo, órgano, nervio, vaso), las estructuras relacionadas, las fuentes y tus **notas personales**, que se guardan solas.

Para seleccionar algo profundo: oculta la capa de encima (H), baja la opacidad del sistema o aísla la estructura. Las capas casi transparentes no capturan el clic.

## 3. Biblioteca
Lista de todas las fichas con búsqueda y filtros por tipo y sistema. *Comparar* muestra dos fichas lado a lado, campo a campo. *Ver en el atlas* abre las estructuras resaltadas en el modelo.

## 4. Modo estudio
- **Tutor**: escribe preguntas como «¿Qué nervio inerva el deltoides?», «origen e inserción del sartorio», «compara tibia y peroné» o «¿dónde está el páncreas?». Es un **sistema de reglas**: responde con el texto de las fichas y sus fuentes, y si un dato no existe lo dice. *Ver en el atlas* lleva a la estructura.
- **Recorridos guiados**: siete itinerarios (huesos de los miembros, manguito de los rotadores, muslo, corazón y grandes vasos, aparato digestivo y encéfalo). En cada paso la cámara se mueve, las estructuras se resaltan y se muestra su ficha. El avance se guarda.
- **Preguntas frecuentes** sobre el uso de la aplicación.
- **Modelo local opcional (Ollama)**: si lo activas en Configuración y tienes Ollama en tu equipo, el tutor puede pedir una explicación redactada a ese modelo, usando como contexto la ficha. Esas respuestas se marcan como **generadas y no verificadas**.

## 5. Evaluaciones
1. Elige el **tipo**:
   - *Mixto*.
   - *Identificar en el modelo 3D*: haz clic sobre la estructura pedida.
   - *Nombrar la estructura resaltada*.
   - *Preguntas de las fichas*.
   - *Repaso*: errores y repetición espaciada vencida.
2. Elige el **ámbito** (sistemas y regiones), la dificultad inicial, el número de preguntas y si quieres **dificultad progresiva**: sube tras 3 aciertos seguidos y baja tras 2 fallos. Las dificultades altas usan estructuras más pequeñas y distractores más parecidos, incluida la contralateral.
3. Por defecto sólo se evalúa **contenido validado**: los nombres y sistemas del catálogo BodyParts3D/FMA y las fichas *revisadas*. Puedes incluir las fichas en borrador; esas preguntas llevan la marca «Ficha en borrador».
4. Responde con el ratón o con **1–4**, **V/F**, e **Intro** para seguir. Cada respuesta muestra si es correcta, la explicación y la fuente. En las preguntas 3D, la respuesta correcta se resalta en azul y tu selección en rojo.
5. Al terminar verás el resultado y podrás **repasar los errores**.

Cada respuesta actualiza la **repetición espaciada (SM-2)**: un acierto aplaza el siguiente repaso (1 día, 6 días, luego más); un fallo lo vuelve a programar a los 10 minutos.

## 6. Mi progreso
- Preguntas respondidas, porcentaje de aciertos, consultas y objetivo diario.
- Estado de la repetición espaciada (nuevas, aprendiendo, consolidando, dominadas) y aciertos por sistema.
- Registro de errores, historial de evaluaciones, favoritos, pendientes, consultas recientes y notas.
- **Exportar**: guarda todo tu progreso en un archivo JSON en `Documentos\CORPUS 3D\Exportaciones`.
- **Importar**: reemplaza el progreso actual por el de un archivo exportado; antes pide confirmación.
- **Copia de seguridad**: copia íntegra de la base de datos SQLite. Para restaurarla, cierra la aplicación y sustituye `corpus3d.sqlite` por la copia; las rutas están en `docs/INSTALL.md`.

## 7. Configuración
Tema (oscuro, claro o del sistema), calidad gráfica, límite de 30 FPS, menos animaciones, objetivo diario, restablecer el atlas, Ollama opcional, lista de atajos, información de la base de datos y borrado de todo el progreso (con confirmación).

### Recomendaciones para portátiles con gráficos integrados (por ejemplo, Ryzen 3 4300U con 8 GB)
- Calidad **Media**, o **Baja** con batería.
- Activa **Limitar a 30 FPS**.
- Muestra sólo los sistemas que estés estudiando. El sistema muscular es el más pesado (437 estructuras, unos 446 000 triángulos).
- El visor sólo dibuja cuando algo cambia, así que en reposo no consume GPU.
