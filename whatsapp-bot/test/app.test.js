import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createApp, echoResponder } from "../src/app.js";
import { createClaudeResponder } from "../src/claude.js";

const config = { token: "t", phoneNumberId: "123", verifyToken: "secreto", appSecret: "app-secret", apiVersion: "v24.0" };
const quiet = { info() {}, warn() {}, error() {} };

function webhookBody(text, id = "wamid.1", from = "593999999999") {
  return {
    object: "whatsapp_business_account",
    entry: [{ changes: [{ field: "messages", value: {
      contacts: [{ wa_id: from, profile: { name: "Mateo" } }],
      messages: [{ id, from, type: "text", text: { body: text } }],
    } }] }],
  };
}

async function start(responder) {
  const sent = [];
  const app = createApp({ config, responder, send: async (m) => sent.push(m), markRead: () => {}, log: quiet });
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  return { url: `http://localhost:${server.address().port}`, sent, close: () => server.close() };
}

const sign = (raw) => "sha256=" + crypto.createHmac("sha256", config.appSecret).update(raw).digest("hex");
const wait = () => new Promise((r) => setTimeout(r, 50));

test("verificación del webhook", async () => {
  const s = await start(echoResponder);
  let r = await fetch(`${s.url}/webhook?hub.mode=subscribe&hub.verify_token=secreto&hub.challenge=42`);
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "42");
  r = await fetch(`${s.url}/webhook?hub.mode=subscribe&hub.verify_token=malo&hub.challenge=42`);
  assert.equal(r.status, 403);
  s.close();
});

test("modo eco responde, rechaza firmas falsas e ignora duplicados", async () => {
  const s = await start(echoResponder);
  const raw = JSON.stringify(webhookBody("hola"));
  const post = (sig) => fetch(`${s.url}/webhook`, { method: "POST", headers: { "content-type": "application/json", "x-hub-signature-256": sig }, body: raw });

  assert.equal((await post("sha256=falsa")).status, 401);
  assert.equal((await post(sign(raw))).status, 200);
  await post(sign(raw)); // reintento de Meta con el mismo id
  await wait();
  assert.equal(s.sent.length, 1);
  assert.equal(s.sent[0].to, "593999999999");
  assert.equal(s.sent[0].text, "Eco: hola");
  assert.equal(s.sent[0].replyTo, "wamid.1");
  s.close();
});

test("el responder de Claude guarda historial y pasa los parámetros esperados", async () => {
  const calls = [];
  const fakeClient = { beta: { messages: { create: async (p) => {
    calls.push(structuredClone(p));
    return { stop_reason: "end_turn", content: [{ type: "text", text: `respuesta ${calls.length}` }] };
  } } } };
  const bot = createClaudeResponder({ client: fakeClient, model: "claude-opus-5-5" });
  assert.equal(await bot.reply("1", "hola"), "respuesta 1");
  assert.equal(await bot.reply("1", "¿y ahora?"), "respuesta 2");
  assert.equal(calls[1].messages.length, 3);
  assert.equal(calls[1].model, "claude-opus-5-5");
  assert.equal(calls[1].fallbacks, "default");
  bot.reset("1");
  await bot.reply("1", "otra vez");
  assert.equal(calls[2].messages.length, 1);
});
