# CORPUS 3D

**Atlas de anatomía humana en 3D, interactivo, educativo y sin conexión, para Windows 10/11.**

CORPUS 3D es una aplicación de escritorio para estudiar anatomía sobre un modelo tridimensional real del cuerpo humano. Funciona entera en tu equipo:

- sin cuentas ni inicio de sesión;
- sin suscripciones, claves de API, servidores externos ni fechas de caducidad;
- sin internet: los modelos, las fichas y las preguntas están dentro de la aplicación;
- tu progreso se guarda en una base de datos SQLite local.

Para compilarla o ejecutarla no hace falta ningún servicio de IA.

## Qué incluye

| Área | Contenido |
|---|---|
| **Atlas 3D** | 931 estructuras con geometría real (BodyParts3D/FMA) en 12 sistemas. Puedes rotar, hacer zoom y desplazar la vista. También puedes seleccionar, resaltar, ocultar y aislar estructuras, cambiar la transparencia por sistema y atenuar el resto. Hay 6 vistas predefinidas, filtro por región, búsqueda en español, inglés o latín con enfoque automático, árbol Sistema → Región → Estructura y capturas de pantalla. |
| **Fichas** | 239 fichas que cubren 445 estructuras: huesos, músculos, órganos, sistema nervioso y vasos. Cada ficha cita sus fuentes, marca su estado editorial (borrador o revisada) y los campos pendientes de verificar. Se editan como datos, sin tocar la aplicación. |
| **Biblioteca** | Explorar y filtrar las fichas, comparar dos estructuras campo a campo y abrirlas en el atlas. |
| **Modo estudio** | Tutor sin conexión basado en reglas: responde «qué es», inervación, origen e inserción, función, localización, comparaciones… citando las fichas. Incluye 7 recorridos guiados por el modelo 3D y preguntas frecuentes. Opcionalmente puede usar un modelo local con Ollama, desactivado por defecto. |
| **Evaluaciones** | Identificación sobre el modelo 3D, nombrar la estructura resaltada, sistema corporal y opción múltiple o verdadero/falso a partir de las fichas. Ámbito por sistema y región, dificultad progresiva, explicación de cada respuesta, registro de errores y repetición espaciada (SM-2). |
| **Mi progreso** | Estadísticas, historial, errores, favoritos, pendientes de repaso, notas, exportar e importar el progreso en JSON y copias de seguridad de la base de datos. |
| **Configuración** | Tema claro u oscuro, calidad gráfica (baja, media, alta), límite de 30 FPS, menos animaciones, atajos de teclado y datos locales. |

## Descarga e instalación

Ver [docs/INSTALL.md](docs/INSTALL.md). En resumen: ejecuta `CORPUS 3D_0.1.0_x64-setup.exe`. No requiere permisos de administrador. Crea un acceso en el menú Inicio y, si lo eliges, en el escritorio. Se desinstala desde *Configuración de Windows → Aplicaciones*.

## Para desarrolladores

```bash
npm ci                    # dependencias
npm run dev               # interfaz en el navegador (http://localhost:1420), con almacenamiento local
npm run tauri dev         # aplicación de escritorio en desarrollo
npm test                  # pruebas: catálogo, contenido, evaluaciones, tutor
cargo test --manifest-path src-tauri/Cargo.toml   # pruebas de la base de datos
```

- Compilar el instalador: [docs/BUILD_INSTALLER.md](docs/BUILD_INSTALLER.md)
- Arquitectura: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Editar o revisar fichas: [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md)
- Inventario de modelos: [docs/MODELS_INVENTORY.md](docs/MODELS_INVENTORY.md)
- Guía de usuario: [docs/USER_GUIDE.md](docs/USER_GUIDE.md)
- Dependencias y licencias: [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md) y [ASSET_LICENSES.md](ASSET_LICENSES.md)
- Estado del proyecto: [PROGRESS.md](PROGRESS.md)

## Licencias

- Código: MIT ([LICENSE](LICENSE)).
- Modelos 3D: **BodyParts3D, Copyright© 2008 Life Science Integrated Database Center licensed by CC Attribution-Share Alike 2.1 Japan**. Los GLB incluidos son una obra derivada (simplificada y convertida) bajo la misma licencia. Detalles en [ASSET_LICENSES.md](ASSET_LICENSES.md).

## Aviso

CORPUS 3D es un recurso educativo. Las fichas están en estado de **borrador** hasta que un docente las revise. No sustituye a los libros de texto ni al criterio profesional, y no debe usarse para diagnóstico ni tratamiento.
