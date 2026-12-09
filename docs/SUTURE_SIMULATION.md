# Laboratorio de suturas: modelo y limitaciones

El laboratorio de suturas es una **práctica de secuencia y precisión espacial** sobre una almohadilla sintética virtual. No es una simulación biomecánica de tejido. Tampoco se ha validado como herramienta de evaluación de habilidades quirúrgicas.

## Motor (`src/simulations/suture/engine.ts`)

El motor es un reductor puro de TypeScript (`sutureReducer`) que no depende de React ni de Three.js. Por eso se puede probar con Vitest y reproducir con exactitud. La interfaz le envía acciones `pointer` con la herramienta activa, la fase del puntero (`down`/`move`/`up`), la posición en el plano de la almohadilla (cm) y la marca de tiempo.

Cada punto simple sigue cuatro pasos:

| Paso | Herramienta | Condición de acierto |
|---|---|---|
| Presentar el borde | Pinza | Tocar a menos de `tolerance` (0,35 cm) del punto de estabilización |
| Pasar la aguja | Portaagujas | Arrastrar desde la entrada (a `bite` = 0,7 cm del borde) hasta la salida opuesta. La cuerda no puede superar el diámetro del arco de la aguja (`needleRadius` 0,95 cm) |
| Anudar | Portaagujas | Tomar el hilo en el nudo y arrastrar. La distancia arrastrada se convierte en tensión (`tieScale`); el rango correcto es 0,75–1,25 |
| Cortar | Tijeras | Tocar el cabo. El largo resultante debe estar entre 0,4 y 1,0 cm |

Configuración por defecto: 4 puntos en x = −2,4, −0,8, 0,8 y 2,4 cm, a lo largo de una incisión de 7,2 cm con una separación inicial de 0,32 cm.

### Colisiones

Las colisiones son geométricas en 2D, sobre el plano de la almohadilla (`src/simulations/collisions/primitives.ts`). Se usan proyección sobre segmentos y polilíneas, cruce de la línea de incisión, círculos y rectángulos. Cuentan como **contactos no deseados**:

- pinza fuera de la zona del borde;
- punción fuera de la entrada;
- tomar el hilo fuera del nudo;
- cortar fuera del hilo;
- un trayecto más largo que el arco de la aguja, que se simula como desgarro del material.

Usar la herramienta equivocada para el paso actual se cuenta por separado.

### Puntuación

```
40 × pasos completados / pasos totales
+ 30 × precisión media × proporción de puntos pasados
+ 15 × puntos con tensión en rango / puntos
+ 15 × cabos en rango / puntos
− 3 × contactos no deseados − 2 × intentos extra − 1 × herramienta incorrecta
```

La puntuación queda limitada al intervalo 0–100. La **precisión** de cada pase combina un 75 % de desviación espacial (respecto de la tolerancia) y un 25 % de oblicuidad (0° ideal, 45° = 0).

**Estos pesos son arbitrarios y de diseño propio.** No proceden de OSATS ni de ningún instrumento validado. Se eligieron para que el ejercicio dé una respuesta útil durante la práctica.

## Visualización

- **Almohadilla:** `PlaneGeometry` deformada por vértice. `gapAt` y `closureAt` calculan cuánto se aproxima la herida cerca de cada punto anudado, y `surfaceOffset` hunde ligeramente el material bajo la tensión.
- **Hilo:** cuerda de Verlet (`rope.ts`) con extremos fijados y colisión con el plano de la almohadilla. Es un efecto visual: no interviene en la puntuación.
- **Aguja:** un arco semicircular (`needleArc`) entre la entrada y la salida.
- **Repetición:** `ReplayRecorder` registra la posición del instrumento a 30 Hz como máximo. El progreso guarda las repeticiones de las 20 sesiones más recientes.

## Otros ejercicios

- **Trayectoria:** seguir una curva generada con semilla, manteniéndose dentro de la tolerancia. Mide la desviación media y el porcentaje del recorrido dentro de la tolerancia.
- **Precisión:** tocar 8 dianas aleatorias generadas con semilla. Mide el error medio y el tiempo.

## Limitaciones conocidas

- No hay física de tejido: sin elasticidad real, sin fricción del hilo y sin profundidad de la mordida.
- Sin háptica. En ratón o pantalla táctil, el gesto es 2D aunque la escena sea 3D.
- Solo se practica el punto simple interrumpido; los puntos continuos, colchonero y otros no están implementados.
- La tensión depende de la distancia del arrastre, no de la fuerza.
- Las métricas no están validadas frente a evaluadores humanos ni frente a resultados de formación.
