# Registro de dependencias y licencias

Las dependencias son de código abierto con licencias permisivas que permiten la redistribución. Ninguna requiere cuenta, clave de API, conexión ni pago. Las versiones exactas están fijadas en `package-lock.json` y `src-tauri/Cargo.lock`.

## Incluidas en la aplicación (frontend)

| Paquete | Versión | Licencia | Uso |
|---|---|---|---|
| react, react-dom | 19.3.1 | MIT | Interfaz |
| three | 0.187.0 | MIT | Motor 3D (WebGL 2), cargador GLTF, decodificador meshopt |
| @react-three/fiber | 9.8.2 | MIT | Integración de Three.js con React |
| @react-three/drei | 10.7.9 | MIT | Utilidades 3D |
| camera-controls | 3.1.2 | MIT | Cámara orbital con transiciones suaves |
| three-mesh-bvh | 0.10.0 | MIT | Selección por rayo acelerada (BVH) |
| zustand | 5.1.0 | MIT | Estado de la aplicación |
| lucide-react | 1.88.0 | ISC | Iconos |
| @fontsource-variable/inter | 5.3.1 | OFL-1.1 | Tipografía Inter, incluida localmente |
| @tauri-apps/api | 2.13.0 | Apache-2.0 OR MIT | Puente con los comandos nativos |

## Incluidas en la aplicación (nativo, Rust)

| Crate | Versión | Licencia | Uso |
|---|---|---|---|
| tauri | 2.13.0 | Apache-2.0 OR MIT | Ventana de escritorio, IPC, empaquetado |
| rusqlite (+ libsqlite3-sys, SQLite incluido en el binario) | 0.43.0 (0.40.0) | MIT; SQLite: dominio público | Base de datos local |
| serde, serde_json | 1.0.229 / 1.0.156 | Apache-2.0 OR MIT | Serialización |
| chrono | 0.4.45 | Apache-2.0 OR MIT | Fechas en nombres de archivos de copia |
| base64 | 0.22.1 | Apache-2.0 OR MIT | Decodificar capturas PNG |

Las dependencias transitivas de Tauri (wry, tao, webview2-com, windows-rs…) usan Apache-2.0, MIT o licencias equivalentes. Para el listado completo: `cargo install cargo-license && cargo license --manifest-path src-tauri/Cargo.toml`.

## Componentes del sistema (no incluidos)

| Componente | Licencia | Nota |
|---|---|---|
| Microsoft Edge WebView2 Runtime | Licencia de Microsoft (componente del sistema) | Incluido en Windows 11 y en Windows 10 actualizado. El instalador incluye el bootstrapper oficial o lo descarga (ver `docs/INSTALL.md`). |
| WebView2Loader.dll | BSD-3-Clause (Microsoft) | Se instala junto al ejecutable (requerido por la compilación MinGW) |

## Herramientas de desarrollo (no se distribuyen)

| Herramienta | Licencia | Uso |
|---|---|---|
| TypeScript 5.9, Vite 8, Vitest 5, @vitejs/plugin-react | Apache-2.0 / MIT | Compilación y pruebas |
| @tauri-apps/cli 2.13 | Apache-2.0 OR MIT | Empaquetado |
| NSIS 3.09 | zlib/libpng | Instalador |
| MinGW-w64 | ZPL / licencias libres | Compilación cruzada |
| gltfpack 1.3 (meshoptimizer) | MIT | Compresión de modelos |
| Python: trimesh (MIT), fast-simplification (MIT), numpy y scipy (BSD-3) | | Pipeline de modelos |
| tempfile (crate) | Apache-2.0 OR MIT | Pruebas de Rust |

## Recursos de contenido
Ver `ASSET_LICENSES.md`: BodyParts3D (CC BY-SA 2.1 JP), FMA, Inter, Lucide y el contenido textual propio.

## Integración opcional
**Ollama** no se incluye ni es necesario. Si el usuario lo instala por su cuenta y lo activa en Configuración, la aplicación se conecta sólo a `127.0.0.1` / `localhost`.
