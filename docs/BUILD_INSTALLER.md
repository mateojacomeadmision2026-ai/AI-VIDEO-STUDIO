# Cómo compilar el instalador de Windows

Hay tres vías. Las tres producen el mismo programa y ninguna depende de servicios de pago ni de IA.

## A. En Windows 10/11 (recomendada)

1. Instala:
   - **Node.js 22 LTS**: https://nodejs.org
   - **Rust** (rustup, toolchain MSVC): https://rustup.rs
   - **Microsoft C++ Build Tools** con la carga «Desarrollo para el escritorio con C++»
   - WebView2 Runtime (ya viene con Windows 11)
2. En una terminal, dentro de la carpeta del proyecto:
   ```powershell
   npm ci
   npm test
   cargo test --manifest-path src-tauri/Cargo.toml
   npx tauri build
   ```
3. Resultado:
   - `src-tauri\target\release\bundle\nsis\CORPUS 3D_0.1.0_x64-setup.exe` (instalador NSIS)
   - `src-tauri\target\release\bundle\msi\CORPUS 3D_0.1.0_x64_es-ES.msi` (instalador MSI; Tauri descarga WiX la primera vez)

El modo `embedBootstrapper` (ver `tauri.conf.json`) mete en el instalador el bootstrapper oficial de WebView2 para los equipos que no lo tengan.

## B. GitHub Actions (sin instalar nada)

El repositorio incluye `.github/workflows/windows-installer.yml`. En GitHub ve a *Actions → «Instalador de Windows» → Run workflow*. También se ejecuta al publicar una etiqueta `v*`. El flujo:
1. ejecuta las pruebas de TypeScript y de Rust;
2. compila con `npx tauri build` en `windows-latest`;
3. publica como artefacto los instaladores `.exe` (NSIS) y `.msi`.

## C. Compilación cruzada desde Linux

Así se generó el instalador de esta entrega (Linux x86_64, MinGW-w64):

```bash
sudo apt install mingw-w64 nsis            # compilador cruzado y makensis
rustup target add x86_64-pc-windows-gnu
npm ci
./scripts/build-windows-cross.sh           # pruebas + tauri build --target x86_64-pc-windows-gnu --bundles nsis
# Si go.microsoft.com no es accesible desde la máquina de compilación:
WEBVIEW_MODE=download ./scripts/build-windows-cross.sh
```

Resultado: `src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/CORPUS 3D_0.1.0_x64-setup.exe`.

Notas de la compilación cruzada:
- Se usa el destino `x86_64-pc-windows-gnu` porque el MSVC no se puede usar en Linux. El ejecutable depende sólo de DLL del sistema y de `WebView2Loader.dll`, que Tauri incluye en el instalador automáticamente.
- Sólo se puede producir el instalador NSIS: el MSI necesita WiX, que sólo funciona en Windows.
- Tauri descarga `nsis_tauri_utils` desde GitHub durante la compilación. En modo `embedBootstrapper` también descarga el bootstrapper de WebView2 desde `go.microsoft.com`.
- El instalador **no está firmado**. Para firmarlo hace falta un certificado de firma de código (ver `bundle.windows.signCommand` en la documentación de Tauri).

## Verificación realizada en la compilación de esta entrega
- Pruebas: 35 de TypeScript (catálogo, contenido, evaluaciones, SM-2, tutor) y 4 de Rust (persistencia, transacciones, tipos, copia de seguridad).
- Comprobado que el instalador contiene `corpus3d.exe` (con la interfaz y los 12 modelos incrustados), `WebView2Loader.dll` y `uninstall.exe`, con los accesos del menú Inicio y del escritorio, el desinstalador y la opción de borrar datos (plantilla NSIS de Tauri).
- La aplicación de escritorio, compilada para Linux con el mismo código, se ejecutó bajo Xvfb: se abre, dibuja el modelo 3D, selecciona estructuras, crea `corpus3d.sqlite` y conserva el progreso al reiniciar.
- **No verificado**: la ejecución del `.exe` en un Windows real. El entorno de compilación no tiene Windows ni Wine. Para comprobarlo, instala el `.exe` en Windows 10/11 o usa la vía B.

## Versionado
Cambia la versión en `package.json` y en `src-tauri/tauri.conf.json` (y en `src-tauri/Cargo.toml`) antes de compilar. Si cambias el esquema de la base de datos, añade una migración nueva en lugar de modificar `0001_initial.sql`.
