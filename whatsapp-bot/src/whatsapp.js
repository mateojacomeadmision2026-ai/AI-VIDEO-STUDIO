// Funciones para hablar con la WhatsApp Cloud API de Meta.
import crypto from "node:crypto";

/**
 * Comprueba la firma X-Hub-Signature-256 que Meta añade a cada webhook.
 * Si no hay WHATSAPP_APP_SECRET configurado, no se comprueba (solo para pruebas).
 */
export function isValidSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret) return true;
  if (!signatureHeader || !rawBody) return false;
  const expected =
    "sha256=" + crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signatureHeader));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Saca de un webhook los mensajes de texto entrantes.
 * Devuelve [{ id, from, name, text }]. Ignora estados (entregado, leído...) y
 * mensajes que no son texto (fotos, audios...), que se devuelven con text = null.
 */
export function extractIncomingMessages(body) {
  const out = [];
  if (body?.object !== "whatsapp_business_account") return out;
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value ?? {};
      const contacts = value.contacts ?? [];
      for (const msg of value.messages ?? []) {
        const contact = contacts.find((c) => c.wa_id === msg.from);
        out.push({
          id: msg.id,
          from: msg.from,
          name: contact?.profile?.name ?? null,
          type: msg.type,
          text: msg.type === "text" ? msg.text?.body ?? "" : null,
        });
      }
    }
  }
  return out;
}

/** Envía un mensaje de texto a un número de WhatsApp. */
export async function sendText({ to, text, token, phoneNumberId, apiVersion, replyTo }) {
  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    // WhatsApp corta los textos de más de 4096 caracteres
    text: { body: text.slice(0, 4096), preview_url: false },
  };
  if (replyTo) payload.context = { message_id: replyTo };

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`WhatsApp API ${res.status}: ${detail}`);
  }
  return res.json();
}

/** Marca un mensaje como leído (los dos ticks azules). Si falla, no pasa nada. */
export async function markAsRead({ messageId, token, phoneNumberId, apiVersion }) {
  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: messageId }),
    });
  } catch {
    /* no es importante */
  }
}
