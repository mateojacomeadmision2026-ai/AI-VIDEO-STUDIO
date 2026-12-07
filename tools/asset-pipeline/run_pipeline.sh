#!/usr/bin/env bash
# Reconstruye todos los recursos anatómicos de CORPUS 3D.
# Requisitos: python3 con trimesh, fast-simplification, scipy, numpy; node (npx gltfpack).
# Uso: tools/asset-pipeline/run_pipeline.sh /ruta/a/BodyParts3D_data
set -euo pipefail
SRC="${1:?Indica la carpeta BodyParts3D_data (con stl/ y parts_list_e.txt)}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
python3 -I "$ROOT/tools/asset-pipeline/build_assets.py" --src "$SRC" --out "$ROOT"
python3 -I "$ROOT/tools/asset-pipeline/build_catalog.py"
mkdir -p "$ROOT/public/models"
for f in "$ROOT"/tools/asset-pipeline/.raw/*.glb; do
  npx --yes gltfpack@1.3 -i "$f" -o "$ROOT/public/models/$(basename "$f")" -cc -kn
done
du -sh "$ROOT/public/models"
