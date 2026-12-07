// La aplicación web: recibe el webhook de WhatsApp y contesta.
import express from "express";
import { extractIncomingMessages, isValidSignature, markAsRead, sendText } from "./whatsapp.js";

export function createApp({ config, responder, send = sendText, markRead = markAsRead, log = console }) {
  const app = express();

  // Guardamos el cuerpo "crudo" para poder comprobar la firma de Meta.
  app.use(express.json({ verify: (req, _res, buf) => { req.rawBody = buf; } }));

  // Meta reenvía el mismo mensaje si tardamos; recordamos los ya atendidos.
  const seen = new Set();
  const remember = (id) => {
    seen.add(id);
    if (seen.size > 1000) seen.delete(seen.values().next().value);
  };

  app.get("/", (_req, res) => res.send("Bot de WhatsApp funcionando ✅"));

  // 1) Verificación del webhook: Meta llama aquí una vez al configurarlo.
  app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    if (mode === "subscribe" && token && token === config.verifyToken) {
      log.info("Webhook verificado por Meta");
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  });

  // 2) Mensajes entrantes.
  app.post("/webhook", (req, res) => {
    if (!isValidSignature(req.rawBody, req.get("x-hub-signature-256"), config.appSecret)) {
      log.warn("Firma de webhook no válida; se ignora");
      return res.sendStatus(401);
    }

    // Respondemos 200 enseguida para que Meta no reintente; el trabajo sigue después.
    res.sendStatus(200);

    const messages = extractIncomingMessages(req.body).filter((m) => !seen.has(m.id));
    for (const m of messages) remember(m.id);

    return Promise.all(messages.map((m) => handleMessage(m))).catch((err) =>
      log.error("Error procesando mensajes:", err),
    );
  });

  async function handleMessage(m) {
    const wa = {
      token: config.token,
      phoneNumberId: config.phoneNumberId,
      apiVersion: config.apiVersion,
    };
    markRead({ ...wa, messageId: m.id });

    let answer;
    if (m.text === null) {
      answer = "Por ahora solo entiendo mensajes de texto 🙂";
    } else if (m.text.trim().toLowerCase() === "/reset") {
      responder.reset?.(m.from);
      answer = "Listo, empezamos una conversación nueva.";
    } else {
      try {
        answer = await responder.reply(m.from, m.text, m);
      } catch (err) {
        log.error("Error generando respuesta:", err);
        answer = "Ups, tuve un problema para responder. Inténtalo de nuevo en un momento.";
      }
    }

    try {
      await send({ ...wa, to: m.from, text: answer, replyTo: m.id });
      log.info(`→ ${m.from}: ${answer.slice(0, 80)}`);
    } catch (err) {
      log.error("Error enviando a WhatsApp:", err.message);
    }
  }

  return app;
}

/** Modo eco: repite el mensaje. Sirve para probar que todo está conectado. */
export const echoResponder = {
  reply: async (_from, text) => `Eco: ${text}`,
};
