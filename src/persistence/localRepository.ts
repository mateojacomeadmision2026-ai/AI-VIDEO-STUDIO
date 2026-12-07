import type {
  ProgressSnapshot,
  QuizAnswerRecord,
  QuizAttempt,
  QuizScope,
  Repository,
  SrsCard,
  StructureStats,
  Visit,
} from "./repository";

interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

interface State {
  settings: Record<string, unknown>;
  favorites: Record<string, number>;
  reviewFlags: Record<string, number>;
  notes: Record<string, { body: string; updatedAt: number }>;
  visits: Visit[];
  srs: Record<string, SrsCard>;
  attempts: QuizAttempt[];
  answers: QuizAnswerRecord[];
  tours: Record<string, { step: number; completed: boolean; updatedAt: number }>;
  nextAttempt: number;
}

const KEY = "corpus3d.v1";
const empty = (): State => ({
  settings: {},
  favorites: {},
  reviewFlags: {},
  notes: {},
  visits: [],
  srs: {},
  attempts: [],
  answers: [],
  tours: {},
  nextAttempt: 1,
});

/** Implementación para navegador y pruebas (localStorage o memoria). */
export class LocalRepository implements Repository {
  readonly kind = "local" as const;
  private s: State;

  constructor(private kv: KV | null = typeof localStorage !== "undefined" ? localStorage : null) {
    let st = empty();
    try {
      const raw = this.kv?.getItem(KEY);
      if (raw) st = { ...st, ...JSON.parse(raw) };
    } catch {
      /* datos corruptos: se empieza de cero sin romper la app */
    }
    this.s = st;
  }

  private save() {
    this.kv?.setItem(KEY, JSON.stringify(this.s));
  }

  async getSetting<T>(key: string) {
    return this.s.settings[key] as T | undefined;
  }
  async setSetting<T>(key: string, value: T) {
    this.s.settings[key] = value;
    this.save();
  }

  async recordVisit(structureId: string) {
    this.s.visits.push({ structureId, visitedAt: Date.now() });
    if (this.s.visits.length > 5000) this.s.visits.splice(0, this.s.visits.length - 5000);
    this.save();
  }
  async recentVisits(limit: number) {
    const seen = new Set<string>();
    const out: Visit[] = [];
    for (let i = this.s.visits.length - 1; i >= 0 && out.length < limit; i--) {
      const v = this.s.visits[i];
      if (!seen.has(v.structureId)) {
        seen.add(v.structureId);
        out.push(v);
      }
    }
    return out;
  }
  async visitCount() {
    return new Set(this.s.visits.map((v) => v.structureId)).size;
  }

  async favorites() {
    return Object.keys(this.s.favorites).sort((a, b) => this.s.favorites[b] - this.s.favorites[a]);
  }
  async setFavorite(id: string, on: boolean) {
    if (on) this.s.favorites[id] = Date.now();
    else delete this.s.favorites[id];
    this.save();
  }
  async reviewFlags() {
    return Object.keys(this.s.reviewFlags);
  }
  async setReviewFlag(id: string, on: boolean) {
    if (on) this.s.reviewFlags[id] = Date.now();
    else delete this.s.reviewFlags[id];
    this.save();
  }

  async getNote(id: string) {
    return this.s.notes[id]?.body ?? "";
  }
  async setNote(id: string, body: string) {
    if (body.trim()) this.s.notes[id] = { body, updatedAt: Date.now() };
    else delete this.s.notes[id];
    this.save();
  }
  async allNotes() {
    return Object.entries(this.s.notes)
      .map(([structureId, n]) => ({ structureId, ...n }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async startAttempt(mode: string, scope: QuizScope) {
    const id = this.s.nextAttempt++;
    this.s.attempts.push({ id, mode, scope, startedAt: Date.now(), finishedAt: null, correct: 0, total: 0 });
    this.save();
    return id;
  }
  async recordAnswer(a: QuizAnswerRecord) {
    this.s.answers.push(a);
    this.save();
  }
  async finishAttempt(id: number, correct: number, total: number) {
    const a = this.s.attempts.find((x) => x.id === id);
    if (a) Object.assign(a, { finishedAt: Date.now(), correct, total });
    this.save();
  }
  async attempts(limit: number) {
    return [...this.s.attempts].sort((a, b) => b.startedAt - a.startedAt).slice(0, limit);
  }
  async wrongAnswers(limit: number) {
    return this.s.answers.filter((a) => !a.correct).sort((a, b) => b.answeredAt - a.answeredAt).slice(0, limit);
  }
  async structureStats() {
    const m = new Map<string, StructureStats>();
    for (const a of this.s.answers) {
      if (!a.structureId) continue;
      const st = m.get(a.structureId) ?? { structureId: a.structureId, correct: 0, wrong: 0, lastAt: 0 };
      if (a.correct) st.correct++;
      else st.wrong++;
      st.lastAt = Math.max(st.lastAt, a.answeredAt);
      m.set(a.structureId, st);
    }
    return [...m.values()];
  }

  async getSrs(id: string) {
    return this.s.srs[id];
  }
  async putSrs(card: SrsCard) {
    this.s.srs[card.structureId] = card;
    this.save();
  }
  async dueSrs(now: number, limit: number) {
    return Object.values(this.s.srs)
      .filter((c) => c.dueAt <= now)
      .sort((a, b) => a.dueAt - b.dueAt)
      .slice(0, limit);
  }
  async allSrs() {
    return Object.values(this.s.srs);
  }

  async getTour(id: string) {
    const t = this.s.tours[id];
    return t ? { step: t.step, completed: t.completed } : undefined;
  }
  async setTour(id: string, step: number, completed: boolean) {
    this.s.tours[id] = { step, completed, updatedAt: Date.now() };
    this.save();
  }

  async exportSnapshot(): Promise<ProgressSnapshot> {
    const s = this.s;
    return {
      format: "corpus3d-progress",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { ...s.settings },
      favorites: Object.entries(s.favorites).map(([structureId, createdAt]) => ({ structureId, createdAt })),
      reviewFlags: Object.entries(s.reviewFlags).map(([structureId, createdAt]) => ({ structureId, createdAt })),
      notes: await this.allNotes(),
      visits: [...s.visits],
      srs: Object.values(s.srs),
      attempts: [...s.attempts],
      answers: [...s.answers],
      tours: Object.entries(s.tours).map(([tourId, t]) => ({ tourId, ...t })),
    };
  }

  async importSnapshot(x: ProgressSnapshot) {
    const st = empty();
    st.settings = { ...x.settings };
    for (const f of x.favorites) st.favorites[f.structureId] = f.createdAt;
    for (const f of x.reviewFlags) st.reviewFlags[f.structureId] = f.createdAt;
    for (const n of x.notes) st.notes[n.structureId] = { body: n.body, updatedAt: n.updatedAt };
    st.visits = [...x.visits];
    for (const c of x.srs) st.srs[c.structureId] = c;
    st.attempts = [...x.attempts];
    st.answers = [...x.answers];
    for (const t of x.tours) st.tours[t.tourId] = { step: t.step, completed: t.completed, updatedAt: t.updatedAt };
    st.nextAttempt = Math.max(0, ...x.attempts.map((a) => a.id)) + 1;
    this.s = st;
    this.save();
  }

  async resetAll() {
    this.s = empty();
    this.kv?.removeItem(KEY);
  }
}
