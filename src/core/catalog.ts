import raw from "@/data/generated/catalog.json";
import type { CatalogData, Group, RegionId, Structure, SystemId } from "./types";
import { REGIONS, SYSTEMS } from "./labels";

/**
 * Catálogo anatómico en memoria. Se construye una sola vez a partir del JSON
 * generado por el pipeline (tools/asset-pipeline) y se distribuye con la app.
 */
export class Catalog {
  readonly structures: Structure[];
  readonly byId = new Map<string, Structure>();
  readonly bySystem = new Map<SystemId, Structure[]>();
  readonly byRegion = new Map<RegionId, Structure[]>();
  /** Estructuras que comparten nombre base (p. ej. fémur derecho e izquierdo). */
  readonly byBase = new Map<string, Structure[]>();
  readonly groups = new Map<string, Group>();
  readonly source: string;

  constructor(data: CatalogData) {
    this.source = data.source;
    this.structures = data.structures;
    for (const g of data.groups) this.groups.set(g.id, g);
    for (const s of this.structures) {
      this.byId.set(s.id, s);
      push(this.bySystem, s.system, s);
      push(this.byRegion, s.region, s);
      push(this.byBase, s.baseEn, s);
    }
    const cmp = (a: Structure, b: Structure) => a.nameEs.localeCompare(b.nameEs, "es");
    for (const list of this.bySystem.values()) list.sort(cmp);
    for (const list of this.byRegion.values()) list.sort(cmp);
  }

  get(id: string | null | undefined): Structure | undefined {
    return id ? this.byId.get(id) : undefined;
  }

  /** Contrapartida contralateral (derecho <-> izquierdo), si existe. */
  counterpart(s: Structure): Structure | undefined {
    if (s.side === "midline") return undefined;
    return this.byBase.get(s.baseEn)?.find((o) => o.id !== s.id && o.side !== s.side);
  }

  /** Árbol Sistema → Región → Elemento (pares bilaterales agrupados). */
  tree(system: SystemId): TreeRegion[] {
    const list = this.bySystem.get(system) ?? [];
    const regions: TreeRegion[] = [];
    for (const r of REGIONS) {
      const items = list.filter((s) => s.region === r.id);
      if (!items.length) continue;
      const byBase = new Map<string, Structure[]>();
      for (const s of items) push(byBase, s.baseEn, s);
      const nodes: TreeNode[] = [];
      for (const members of byBase.values()) {
        if (members.length === 1) nodes.push({ kind: "leaf", structure: members[0] });
        else {
          const label = pairLabel(members);
          nodes.push({ kind: "pair", key: members[0].baseEn, label, members: sortSides(members) });
        }
      }
      nodes.sort((a, b) => nodeLabel(a).localeCompare(nodeLabel(b), "es"));
      regions.push({ region: r.id, label: r.label, count: items.length, nodes });
    }
    return regions;
  }

  systemsPresent(): SystemId[] {
    return SYSTEMS.map((s) => s.id).filter((id) => this.bySystem.has(id));
  }
}

export type TreeNode =
  | { kind: "leaf"; structure: Structure }
  | { kind: "pair"; key: string; label: string; members: Structure[] };

export interface TreeRegion {
  region: RegionId;
  label: string;
  count: number;
  nodes: TreeNode[];
}

function push<K, V>(m: Map<K, V[]>, k: K, v: V) {
  const l = m.get(k);
  if (l) l.push(v);
  else m.set(k, [v]);
}

const SIDE_SUFFIX = / (derech|izquierd)(o|a|os|as)$/;

/** Nombre del par sin el adjetivo de lateralidad. */
export function pairLabel(members: Structure[]): string {
  return members[0].nameEs.replace(SIDE_SUFFIX, "");
}

function sortSides(ms: Structure[]) {
  const order = { right: 0, left: 1, midline: 2 } as const;
  return [...ms].sort((a, b) => order[a.side] - order[b.side]);
}

export function nodeLabel(n: TreeNode): string {
  return n.kind === "leaf" ? n.structure.nameEs : n.label;
}

export const catalog = new Catalog(raw as unknown as CatalogData);
