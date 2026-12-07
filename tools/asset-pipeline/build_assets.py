#!/usr/bin/env python3
"""
CORPUS 3D — pipeline de recursos anatómicos.

Convierte los modelos STL de BodyParts3D 3.0 (DBCLS, CC BY-SA 2.1 JP) en:
  * public/models/<sistema>.glb  — un GLB por sistema corporal; cada malla es un
    nodo cuyo nombre es el identificador estable (FMAxxxx / BPxx).
  * src/data/generated/structures.json — catálogo de estructuras (id, nombres,
    sistema, región, lateralidad, jerarquía, bounding box, nº de triángulos).

Uso:
  python3 -I tools/asset-pipeline/build_assets.py --src <ruta>/BodyParts3D_data --out <raíz del proyecto>

Etapas:
  1. decimate  : carga cada STL, convierte coordenadas (mm, Z arriba, -Y anterior)
                 a metros con Y arriba y +Z anterior, simplifica (quadric
                 decimation) y guarda en caché (.npz).
  2. assemble  : agrupa por sistema y escribe GLB sin comprimir.
  3. (externo) : gltfpack cuantiza y comprime (meshopt) — ver README del pipeline.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from collections import deque
from concurrent.futures import ProcessPoolExecutor

import numpy as np

# ---------------------------------------------------------------------------
# Sistemas corporales (raíces FMA del árbol "conventional part of" de BP3D)
# ---------------------------------------------------------------------------
SYSTEM_ROOTS = {
    "FMA23881": "skeletal",
    "FMA72954": "muscular",
    "FMA7157": "nervous",
    "FMA7161": "cardiovascular",
    "FMA7158": "respiratory",
    "FMA7152": "digestive",
    "FMA7159": "urinary",
    "FMA7160": "reproductive",
    "FMA9668": "endocrine",
    "FMA74594": "lymphatic",
    "FMA78499": "sense",
    "FMA72979": "integumentary",
}
# Prioridad para elegir el sistema "primario" (archivo GLB donde vive la malla)
SYSTEM_PRIORITY = [
    "skeletal", "muscular", "nervous", "cardiovascular", "respiratory",
    "digestive", "urinary", "reproductive", "endocrine", "lymphatic", "sense",
    "integumentary",
]
# Correcciones didácticas del sistema primario (el árbol part-of de BP3D sitúa
# p. ej. los dientes bajo "mouth" -> respiratorio y el globo ocular bajo la órbita ósea).
PRIMARY_OVERRIDES = [
    (re.compile(r"tooth|gingiva|labial part of mouth"), "digestive"),
    (re.compile(r"eyeball"), "sense"),
    (re.compile(r"pineal body|pituitary gland"), "endocrine"),
]
# Fracción de triángulos conservada por sistema (presupuesto para GPU integrada)
SYSTEM_RATIO = {
    "skeletal": 0.10,
    "muscular": 0.022,
    "nervous": 0.07,
    "cardiovascular": 0.16,
    "respiratory": 0.10,
    "digestive": 0.14,
    "urinary": 0.35,
    "reproductive": 0.35,
    "endocrine": 0.35,
    "lymphatic": 0.30,
    "sense": 0.25,
    "integumentary": 0.035,
}
MIN_FACES = 400          # las mallas pequeñas no se reducen por debajo de esto
MAX_FACES = 24000        # tope por malla

# Regiones (partes cardinales FMA)
REGION_ROOTS = {
    "FMA7154": "head",
    "FMA7155": "neck",
    "FMA9576": "thorax",
    "FMA9577": "abdomen",
    "FMA9578": "pelvis",
    "FMA14181": "back",
    "FMA7183": "upper_limb",
    "FMA7184": "lower_limb",
    "FMA7181": "trunk",
}

# Estructuras excluidas (pelo: sin valor educativo y muy pesadas)
EXCLUDED: set[str] = set()
EXCLUDED_NAME_PAT = re.compile(r"hairs?$|eyebrows$")


def read_tsv(path):
    with open(path, encoding="utf-8") as fh:
        rows = [ln.split("\t") for ln in fh.read().splitlines()[1:] if ln.strip()]
    return [[c.strip().strip('"') for c in r] for r in rows]


def load_metadata(src):
    names = {r[0]: r[1] for r in read_tsv(os.path.join(src, "parts_list_e.txt"))}
    parents: dict[str, list[str]] = {}
    for fn in ("conventional_part_of.txt", "composite_parts.txt"):
        for r in read_tsv(os.path.join(src, fn)):
            p, pn, c = r[0], r[1], r[2]
            names.setdefault(p, pn)
            if len(r) > 3:
                names.setdefault(c, r[3])
            lst = parents.setdefault(c, [])
            if p not in lst:
                lst.append(p)
    return names, parents


def ancestors(x, parents):
    seen, stack = set(), [x]
    while stack:
        for p in parents.get(stack.pop(), ()):
            if p not in seen:
                seen.add(p)
                stack.append(p)
    return seen


def path_to(x, target, parents):
    """Camino más corto (BFS) desde x hasta target subiendo por part-of."""
    prev = {x: None}
    q = deque([x])
    while q:
        n = q.popleft()
        if n == target:
            out = []
            while n is not None:
                out.append(n)
                n = prev[n]
            return list(reversed(out))  # [x, ..., target]
        for p in parents.get(n, ()):
            if p not in prev and p != "FMA7153":  # evitar "cardinal body part"
                prev[p] = n
                q.append(p)
    return None


LAT_RE = re.compile(r"\b(right|left)\b")


def laterality(name):
    sides = LAT_RE.findall(name)
    if not sides:
        return "midline"
    # el último término de lateralidad describe el lado corporal del objeto
    return sides[-1]


# ---------------------------------------------------------------------------
# Etapa 1: decimación
# ---------------------------------------------------------------------------
def _decimate_one(args):
    sid, stl_path, ratio, cache_path = args
    if os.path.exists(cache_path):
        return sid, "cached"
    import trimesh
    import fast_simplification

    m = trimesh.load(stl_path, process=True, force="mesh")
    v = np.asarray(m.vertices, dtype=np.float64)
    f = np.asarray(m.faces, dtype=np.int64)
    # mm, Z arriba, -Y anterior, +X izquierda del sujeto  ->  m, Y arriba, +Z anterior
    v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], axis=1) / 1000.0
    n0 = len(f)
    target = int(min(MAX_FACES, max(MIN_FACES, n0 * ratio)))
    if target < n0:
        red = 1.0 - target / n0
        v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_reduction=red, agg=6)
    mm = trimesh.Trimesh(vertices=v, faces=f, process=True)
    mm.remove_unreferenced_vertices()
    normals = np.asarray(mm.vertex_normals, dtype=np.float32)
    np.savez_compressed(
        cache_path,
        v=np.asarray(mm.vertices, dtype=np.float32),
        f=np.asarray(mm.faces, dtype=np.uint32),
        n=normals,
        orig=np.array([n0]),
    )
    return sid, f"{n0}->{len(mm.faces)}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="carpeta BodyParts3D_data (con stl/ y *.txt)")
    ap.add_argument("--out", required=True, help="raíz del proyecto CORPUS 3D")
    ap.add_argument("--cache", default=None)
    ap.add_argument("--jobs", type=int, default=max(1, (os.cpu_count() or 2) - 0))
    ap.add_argument("--stage", choices=["all", "decimate", "assemble"], default="all")
    a = ap.parse_args()

    cache = a.cache or os.path.join(a.out, "tools", "asset-pipeline", ".cache")
    os.makedirs(cache, exist_ok=True)
    names, parents = load_metadata(a.src)
    stl_dir = os.path.join(a.src, "stl")
    ids = sorted(f[:-4] for f in os.listdir(stl_dir) if f.endswith(".stl"))

    records = []
    for sid in ids:
        name = names.get(sid, sid)
        if sid in EXCLUDED or EXCLUDED_NAME_PAT.search(name):
            continue
        anc = ancestors(sid, parents)
        systems = [SYSTEM_ROOTS[k] for k in anc if k in SYSTEM_ROOTS]
        systems = sorted(set(systems), key=SYSTEM_PRIORITY.index)
        if not systems:
            print("sin sistema:", sid, name, file=sys.stderr)
            continue
        primary = systems[0]
        for pat, sysid in PRIMARY_OVERRIDES:
            if pat.search(name):
                primary = sysid
                if sysid not in systems:
                    systems.append(sysid)
                break
        regions = sorted({REGION_ROOTS[k] for k in anc if k in REGION_ROOTS})
        if "trunk" in regions and len(regions) > 1:
            regions.remove("trunk")
        p = path_to(sid, next(k for k, v in SYSTEM_ROOTS.items() if v == primary), parents) or [sid]
        groups = [g for g in p[1:-1]]  # grupos intermedios, del más cercano al más general
        records.append({
            "id": sid,
            "nameEn": name,
            "system": primary,
            "systems": systems,
            "regions": regions,
            "side": laterality(name),
            "groups": [{"id": g, "nameEn": names.get(g, g)} for g in groups],
        })

    if a.stage in ("all", "decimate"):
        jobs = [
            (r["id"], os.path.join(stl_dir, r["id"] + ".stl"), SYSTEM_RATIO[r["system"]],
             os.path.join(cache, r["id"] + ".npz"))
            for r in records
        ]
        # las mallas grandes primero para equilibrar la carga
        jobs.sort(key=lambda j: -os.path.getsize(j[1]))
        done = 0
        with ProcessPoolExecutor(max_workers=a.jobs) as ex:
            for sid, msg in ex.map(_decimate_one, jobs):
                done += 1
                if done % 25 == 0 or done == len(jobs):
                    print(f"[{done}/{len(jobs)}] {sid} {msg}", flush=True)

    if a.stage in ("all", "assemble"):
        assemble(records, cache, a.out)


def assemble(records, cache, out):
    import trimesh

    models_dir = os.path.join(out, "public", "models")
    raw_dir = os.path.join(out, "tools", "asset-pipeline", ".raw")
    data_dir = os.path.join(out, "src", "data", "generated")
    for d in (models_dir, raw_dir, data_dir):
        os.makedirs(d, exist_ok=True)

    by_system: dict[str, list] = {}
    for r in records:
        by_system.setdefault(r["system"], []).append(r)

    catalog = []
    for system, recs in by_system.items():
        scene = trimesh.Scene()
        for r in recs:
            d = np.load(os.path.join(cache, r["id"] + ".npz"))
            mesh = trimesh.Trimesh(vertices=d["v"], faces=d["f"], vertex_normals=d["n"], process=False)
            mesh.metadata["name"] = r["id"]
            scene.add_geometry(mesh, node_name=r["id"], geom_name=r["id"])
            bmin, bmax = d["v"].min(0), d["v"].max(0)
            r2 = dict(r)
            r2["bbox"] = [np.round(bmin, 4).tolist(), np.round(bmax, 4).tolist()]
            r2["triangles"] = int(len(d["f"]))
            r2["sourceTriangles"] = int(d["orig"][0])
            catalog.append(r2)
        path = os.path.join(raw_dir, f"{system}.glb")
        scene.export(path)
        print("GLB", system, len(recs), "mallas", os.path.getsize(path) // 1024, "KiB")

    catalog.sort(key=lambda r: r["id"])
    with open(os.path.join(data_dir, "structures.json"), "w", encoding="utf-8") as fh:
        json.dump(catalog, fh, ensure_ascii=False, separators=(",", ":"))
    print("catálogo:", len(catalog), "estructuras")


if __name__ == "__main__":
    main()
