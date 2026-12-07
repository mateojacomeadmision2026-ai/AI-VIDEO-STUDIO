#!/usr/bin/env python3
"""
CORPUS 3D — genera el catálogo final (src/data/generated/catalog.json) a partir de:
  * src/data/generated/structures.json   (salida de build_assets.py)
  * content/nomenclature/names-es.tsv     (nombres de estructuras)
  * content/nomenclature/groups-es.tsv    (nombres de grupos jerárquicos)

Falla (exit 1) si alguna estructura no tiene nombre en español, para que nunca se
muestre una traducción inventada en tiempo de ejecución.
"""
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ADJ = {
    "right": {"m": "derecho", "f": "derecha", "mp": "derechos", "fp": "derechas"},
    "left": {"m": "izquierdo", "f": "izquierda", "mp": "izquierdos", "fp": "izquierdas"},
}
LAT_RE = re.compile(r"\b(right|left) ")


def load_tsv(path):
    out = {}
    if not os.path.exists(path):
        return out
    with open(path, encoding="utf-8") as fh:
        for ln in fh:
            ln = ln.rstrip("\n")
            if not ln or ln.startswith("#"):
                continue
            parts = ln.split("\t")
            out[parts[0]] = (parts[1], parts[2] if len(parts) > 2 else "m")
    return out


def base_name(en):
    en = en.replace(", nsn", "")
    sides = re.findall(r"\b(right|left)\b", en)
    return LAT_RE.sub("", en).strip(), (sides[-1] if sides else None)


def translate(en, table):
    b, side = base_name(en)
    if b not in table:
        return None
    es, g = table[b]
    if side:
        es = f"{es} {ADJ[side][g]}"
    return es


NEIGHBORS = {
    frozenset(p) for p in [
        ("pelvis", "lower_limb"), ("pelvis", "abdomen"), ("thorax", "back"), ("abdomen", "back"),
        ("neck", "back"), ("thorax", "upper_limb"), ("thorax", "neck"), ("head", "neck"),
        ("pelvis", "back"), ("upper_limb", "back"), ("thorax", "abdomen"),
    ]
}


def geometric_region(bbox):
    """Región por posición del centro de la caja envolvente (umbrales calibrados con
    puntos de referencia óseos del modelo BP3D: hioides, T1, T12, L5, coxal, húmero)."""
    (x0, y0, _z0), (x1, y1, _z1) = bbox
    cx, cy = abs((x0 + x1) / 2), (y0 + y1) / 2
    if y1 - y0 > 0.45:
        return "multiple"
    if cx > 0.17 and cy > 0.62:
        return "upper_limb"
    if cy > 1.44:
        return "head"
    if cy > 1.37:
        return "neck"
    if cy > 1.05:
        return "thorax"
    if cy > 0.93:
        return "abdomen"
    if cy > 0.76 and cx < 0.13:
        return "pelvis"
    return "lower_limb"


def primary_region(s):
    g = geometric_region(s["bbox"])
    fma = s["regions"]
    if s["system"] == "reproductive":
        return "pelvis"  # incluye genitales externos (región perineal)
    if g == "multiple" and len(fma) == 1:
        return fma[0]
    if g != "multiple" and len(fma) == 1 and (fma[0] == g or frozenset((fma[0], g)) in NEIGHBORS):
        return fma[0]
    return g


def main():
    gen = os.path.join(ROOT, "src", "data", "generated")
    structures = json.load(open(os.path.join(gen, "structures.json"), encoding="utf-8"))
    names = load_tsv(os.path.join(ROOT, "content", "nomenclature", "names-es.tsv"))
    groups_tbl = load_tsv(os.path.join(ROOT, "content", "nomenclature", "groups-es.tsv"))

    missing, missing_groups = [], {}
    groups = {}
    for s in structures:
        es = translate(s["nameEn"], names)
        if es is None:
            missing.append(s["nameEn"])
            es = s["nameEn"]
        s["nameEs"] = es
        s["baseEn"] = base_name(s["nameEn"])[0]
        s["region"] = primary_region(s)
        s["fmaRegions"] = s.pop("regions")
        gids = []
        for g in s.pop("groups"):
            ges = translate(g["nameEn"], groups_tbl) or translate(g["nameEn"], names)
            if ges is None:
                missing_groups[g["nameEn"]] = missing_groups.get(g["nameEn"], 0) + 1
                ges = g["nameEn"]
            groups[g["id"]] = {"id": g["id"], "nameEn": g["nameEn"], "nameEs": ges}
            gids.append(g["id"])
        s["groups"] = gids

    out = {
        "source": "BodyParts3D 3.0 (20110915), © DBCLS, CC BY-SA 2.1 JP",
        "structures": structures,
        "groups": sorted(groups.values(), key=lambda g: g["id"]),
    }
    with open(os.path.join(gen, "catalog.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"estructuras: {len(structures)}  grupos: {len(groups)}")
    if missing_groups:
        print("GRUPOS SIN TRADUCCIÓN:", len(missing_groups))
        for k in sorted(missing_groups):
            print("  ", k)
    if missing:
        print("ESTRUCTURAS SIN TRADUCCIÓN:", len(missing))
        for k in sorted(set(missing)):
            print("  ", k)
        sys.exit(1)
    if missing_groups and "--strict" in sys.argv:
        sys.exit(1)


if __name__ == "__main__":
    main()
