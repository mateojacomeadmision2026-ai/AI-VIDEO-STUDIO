/** Normaliza texto para búsquedas: minúsculas y sin diacríticos. */
export function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Puntuación simple de coincidencia (0 = no coincide). Prioriza inicio de palabra y título. */
export function matchScore(query: string, title: string, extra = ''): number {
  const q = norm(query);
  if (!q) return 0;
  const t = norm(title);
  const e = norm(extra);
  const terms = q.split(/\s+/).filter(Boolean);
  let score = 0;
  for (const term of terms) {
    if (t === term) score += 12;
    else if (t.startsWith(term)) score += 8;
    else if (new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t)) score += 6;
    else if (t.includes(term)) score += 4;
    else if (e.includes(term)) score += 1.5;
    else return 0;
  }
  return score;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('es-419', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function downloadText(filename: string, text: string, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
