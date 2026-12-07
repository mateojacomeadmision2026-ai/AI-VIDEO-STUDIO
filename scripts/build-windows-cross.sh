#!/usr/bin/env bash
# Compila el instalador NSIS de Windows desde Linux (compilación cruzada con MinGW-w64).
#
# Requisitos (Debian/Ubuntu):
#   sudo apt install mingw-w64 nsis
#   rustup target add x86_64-pc-windows-gnu
#   npm ci
#
# Resultado: src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/CORPUS 3D_<versión>_x64-setup.exe
#
# Nota: el modo «embedBootstrapper» de tauri.conf.json descarga el instalador de WebView2 desde
# go.microsoft.com durante la compilación. Si ese dominio no es accesible, se puede usar
#   WEBVIEW_MODE=download ./scripts/build-windows-cross.sh
# que en su lugar descarga WebView2 durante la instalación SOLO si el equipo no lo tiene
# (Windows 11 y Windows 10 actualizado ya lo incluyen).
set -euo pipefail
cd "$(dirname "$0")/.."

npm test
cargo test --manifest-path src-tauri/Cargo.toml

EXTRA=()
if [[ "${WEBVIEW_MODE:-embed}" == "download" ]]; then
  CFG="$(mktemp --suffix=.json)"
  echo '{"bundle":{"windows":{"webviewInstallMode":{"type":"downloadBootstrapper","silent":true}}}}' > "$CFG"
  EXTRA=(--config "$CFG")
fi

npx tauri build --target x86_64-pc-windows-gnu --bundles nsis "${EXTRA[@]}"
ls -la src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/
sha256sum src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/*.exe
