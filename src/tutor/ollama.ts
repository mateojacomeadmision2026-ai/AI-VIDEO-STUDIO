/**
 * Integración OPCIONAL con un modelo de lenguaje que el usuario ejecute en su propio
 * equipo mediante Ollama (https://ollama.com). Desactivada por defecto.
 *
 * - La aplicación funciona completa sin ella.
 * - Sólo se conecta a la dirección local configurada (127.0.0.1 / localhost).
 * - El modelo recibe como contexto el texto de las fichas locales y se le pide que no
 *   salga de él; aun así, su respuesta se muestra marcada como generada y no verificada.
 */

export interface OllamaOptions {
  url: string;
  model: string;
}

export function isLocalUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost");
  } catch {
    return false;
  }
}

export async function ollamaAvailable(o: OllamaOptions, timeoutMs = 1500): Promise<{ ok: boolean; models: string[] }> {
  if (!isLocalUrl(o.url)) return { ok: false, models: [] };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(`${o.url.replace(/\/$/, "")}/api/tags`, { signal: ctrl.signal });
    if (!r.ok) return { ok: false, models: [] };
    const j = (await r.json()) as { models?: { name: string }[] };
    return { ok: true, models: (j.models ?? []).map((m) => m.name) };
  } catch {
    return { ok: false, models: [] };
  } finally {
    clearTimeout(t);
  }
}

export async function ollamaExplain(o: OllamaOptions, question: string, context: string, timeoutMs = 90_000): Promise<string> {
  if (!isLocalUrl(o.url)) throw new Error("Por seguridad sólo se admite una dirección local (127.0.0.1 o localhost).");
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(`${o.url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: o.model,
        stream: false,
        options: { temperature: 0.2 },
        messages: [
          {
            role: "system",
            content:
              "Eres un asistente de estudio de anatomía. Responde en español, de forma breve y didáctica, " +
              "usando EXCLUSIVAMENTE la información del CONTEXTO. Si el contexto no contiene la respuesta, " +
              "dilo claramente y no inventes datos.",
          },
          { role: "user", content: `CONTEXTO:\n${context}\n\nPREGUNTA: ${question}` },
        ],
      }),
    });
    if (!r.ok) throw new Error(`Ollama respondió ${r.status}`);
    const j = (await r.json()) as { message?: { content?: string } };
    return j.message?.content?.trim() || "(sin respuesta)";
  } finally {
    clearTimeout(t);
  }
}
