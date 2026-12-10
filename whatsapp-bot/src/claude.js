// Genera respuestas con Claude y recuerda la conversación de cada persona (en memoria).
import Anthropic from "@anthropic-ai/sdk";

const DEFAULT_SYSTEM_PROMPT = `Eres un asistente amable que responde por WhatsApp.
Escribe en el idioma de la persona (normalmente español).
Responde corto, como en un chat: dos o tres frases salvo que te pidan más.
No uses tablas ni encabezados de Markdown; WhatsApp solo entiende *negrita* y _cursiva_.`;

// Para no gastar de más, cada conversación se reinicia al llegar a este número de mensajes.
const MAX_MESSAGES_PER_CONVERSATION = 40;

export function createClaudeResponder({
  apiKey = process.env.ANTHROPIC_API_KEY,
  model = process.env.CLAUDE_MODEL || "claude-opus-5-5",
  systemPrompt = process.env.BOT_SYSTEM_PROMPT || DEFAULT_SYSTEM_PROMPT,
  client = new Anthropic({ apiKey }),
} = {}) {
  // Historial por número de teléfono: { [telefono]: MessageParam[] }
  const conversations = new Map();

  async function reply(from, text) {
    let history = conversations.get(from) ?? [];
    if (history.length >= MAX_MESSAGES_PER_CONVERSATION) history = [];

    const messages = [...history, { role: "user", content: text }];

    const response = await client.beta.messages.create({
      model,
      max_tokens: 4000,
      system: systemPrompt,
      messages,
      // Respuestas de chat: esfuerzo bajo = más rápido y más barato.
      output_config: { effort: "low" },
      // Si el modelo rechaza la petición, la API reintenta sola con otro modelo.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (response.stop_reason === "refusal") {
      // No guardamos el turno rechazado; la persona puede volver a intentarlo.
      return "Lo siento, no puedo ayudar con eso.";
    }

    const answer = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    // Guardamos el contenido completo (no solo el texto) para que el historial sea válido.
    conversations.set(from, [...messages, { role: "assistant", content: response.content }]);

    return answer || "🤔";
  }

  function reset(from) {
    conversations.delete(from);
  }

  return { reply, reset };
}
