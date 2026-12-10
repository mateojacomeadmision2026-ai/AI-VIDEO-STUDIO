// Punto de entrada: lee la configuración y arranca el servidor.
import { createApp, echoResponder } from "./app.js";

const config = {
  token: process.env.WHATSAPP_TOKEN,
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
  verifyToken: process.env.WHATSAPP_VERIFY_TOKEN,
  appSecret: process.env.WHATSAPP_APP_SECRET,
  apiVersion: process.env.GRAPH_API_VERSION || "v24.0",
};

const missing = ["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_VERIFY_TOKEN"].filter(
  (k) => !process.env[k],
);
if (missing.length) {
  console.warn(`⚠️  Faltan variables en .env: ${missing.join(", ")}`);
}
if (!config.appSecret) {
  console.warn("⚠️  WHATSAPP_APP_SECRET vacío: no se comprueba la firma de Meta (vale para pruebas).");
}

const mode = (process.env.BOT_MODE || "echo").toLowerCase();
let responder = echoResponder;
if (mode === "claude") {
  const { createClaudeResponder } = await import("./claude.js");
  responder = createClaudeResponder();
}

const port = Number(process.env.PORT) || 3000;
createApp({ config, responder }).listen(port, () => {
  console.log(`Bot de WhatsApp en modo "${mode}" escuchando en http://localhost:${port}`);
});
