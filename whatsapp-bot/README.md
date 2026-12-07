# Bot de WhatsApp

Un servidor pequeño en Node que recibe los mensajes de WhatsApp (Cloud API de Meta) y contesta.
Tiene dos modos:

- **`echo`**: repite lo que le escribes. Úsalo primero para comprobar que todo está bien conectado.
- **`claude`**: responde con texto generado por Claude y recuerda la conversación de cada persona.

> Las partes marcadas con **(supuesto)** son cosas que no pude comprobar desde aquí; revísalas en el panel de Meta.

## 1. Requisitos

- Node.js 20 o superior (`node -v`).
- Una cuenta de Facebook para entrar en [developers.facebook.com](https://developers.facebook.com).
- Para que Meta pueda llegar a tu ordenador: [ngrok](https://ngrok.com) o `cloudflared` (gratis).
- Para el modo `claude`: una cuenta en [platform.claude.com](https://platform.claude.com) (Claude Console).

## 2. Instalar

```bash
cd whatsapp-bot
npm install
cp .env.example .env
```

## 3. Crear la app en Meta

1. Entra en [developers.facebook.com/apps](https://developers.facebook.com/apps) y pulsa **Crear app**.
2. Elige el caso de uso de **WhatsApp** (“Conectar con clientes a través de WhatsApp”) y una cuenta comercial (Meta te deja crear una de prueba). **(supuesto: los nombres de los botones cambian a menudo)**
3. En el menú de la app ve a **WhatsApp → Configuración de la API** (API Setup). Ahí verás:
   - un **número de prueba** que Meta te regala,
   - el **Phone number ID** → cópialo en `WHATSAPP_PHONE_NUMBER_ID`,
   - un botón para generar un **token de acceso temporal** (dura 24 h) → cópialo en `WHATSAPP_TOKEN`.
4. En la misma página, en **Para**, añade tu número de móvil y confírmalo con el código que te llega.
   Con el número de prueba solo puedes escribir a números que estén en esa lista.
5. En **Configuración de la app → Básica**, copia la **Clave secreta de la app** en `WHATSAPP_APP_SECRET`.
6. Inventa una frase cualquiera y ponla en `WHATSAPP_VERIFY_TOKEN` (por ejemplo `mi-bot-2026`).

## 4. Arrancar en modo eco

```bash
npm start
```

Deberías ver `Bot de WhatsApp en modo "echo" escuchando en http://localhost:3000`.

En otra terminal, abre un túnel para que Meta llegue a tu ordenador:

```bash
ngrok http 3000
```

Copia la dirección `https://….ngrok-free.app` que te da.

## 5. Conectar el webhook

1. En Meta, ve a **WhatsApp → Configuración** (Configuration) → **Webhook → Editar**.
2. **URL de devolución de llamada**: `https://TU-DIRECCION-NGROK/webhook`
3. **Token de verificación**: la misma frase que pusiste en `WHATSAPP_VERIFY_TOKEN`.
4. Pulsa **Verificar y guardar**. En la terminal del bot saldrá `Webhook verificado por Meta`.
5. En **Campos del webhook**, suscríbete a **messages**.

Ahora escribe “hola” desde tu móvil al número de prueba. El bot debería contestar `Eco: hola`. 🎉

## 6. Activar las respuestas de Claude

1. Consigue acceso a la API de Claude. En tu ordenador lo más fácil es iniciar sesión con
   `ant auth login` (la CLI de Anthropic, abre el navegador; no hay que copiar ninguna clave).
   Si prefieres una clave, créala en la Claude Console → **API keys** y ponla en `ANTHROPIC_API_KEY`.
   En un servidor en la nube usa siempre la clave.
2. En `.env` cambia `BOT_MODE=claude`.
3. Reinicia el bot (`Ctrl+C` y `npm start`).

Detalles:

- El modelo por defecto es `claude-opus-5-5`, con esfuerzo bajo (`effort: "low"`) para que responda rápido y gaste poco.
  Puedes cambiarlo con `CLAUDE_MODEL` (por ejemplo `claude-haiku-5-5` es mucho más barato).
- La personalidad del bot se cambia con `BOT_SYSTEM_PROMPT`.
- Escribir `/reset` en el chat borra la memoria de la conversación.
- La memoria vive en la RAM: si reinicias el bot, se olvida todo. Cada conversación se reinicia sola a los 40 mensajes.
- Si Claude rechaza una petición, la API prueba sola con otro modelo (parámetro `fallbacks: "default"`).

## 7. Antes de usarlo “de verdad”

- **Token permanente**: el temporal caduca en 24 h. Crea un *usuario del sistema* en el
  [Business Manager](https://business.facebook.com/settings/system-users) con permisos
  `whatsapp_business_messaging` y `whatsapp_business_management`, y genera un token sin caducidad.
- **Número propio**: el número de prueba solo sirve para hasta 5 destinatarios. Para un número real hay que añadirlo y verificarlo en Meta.
- **Ventana de 24 horas**: WhatsApp solo deja mandar texto libre durante 24 h desde el último mensaje de la persona.
  Este bot solo responde, así que no hay problema.
- **Alojamiento**: para que funcione con el ordenador apagado, súbelo a un servicio como Render, Railway o Fly.io
  y pon allí las mismas variables del `.env`.
- **Versión de la API**: `GRAPH_API_VERSION=v24.0` es un **(supuesto)**; usa la que muestre Meta en sus ejemplos.

## Estructura

| Archivo | Qué hace |
|---|---|
| `src/server.js` | Lee el `.env` y arranca el servidor |
| `src/app.js` | Rutas `/webhook` (verificación y mensajes), modo eco |
| `src/whatsapp.js` | Enviar mensajes, marcar como leído, comprobar la firma de Meta |
| `src/claude.js` | Respuestas con Claude y memoria por conversación |
| `test/app.test.js` | Pruebas (`npm test`), no necesitan claves |
