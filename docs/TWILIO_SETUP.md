# 📱 Configuración de Twilio WhatsApp

Guía paso a paso para configurar Twilio WhatsApp con n8n.

## 🎯 Prerequisitos

- Cuenta de Twilio (gratuita para empezar)
- n8n instalado y accesible públicamente

## 📝 Pasos de Configuración

### 1. Crear Cuenta en Twilio

1. Ve a [twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Regístrate con tu email
3. Verifica tu número de teléfono
4. Completa el cuestionario inicial

### 2. Configurar WhatsApp Sandbox (Desarrollo)

Para desarrollo y pruebas, usa el Sandbox de WhatsApp:

1. En el dashboard de Twilio, ve a **Messaging** → **Try it out** → **Send a WhatsApp message**
2. Verás un código como: `join <palabra-clave>`
3. Desde tu WhatsApp personal, envía ese mensaje al número indicado (ej: `+1 415 523 8886`)
4. Recibirás confirmación de que estás conectado al Sandbox

### 3. Obtener Credenciales

En el dashboard de Twilio:

1. Ve a **Account** → **API keys & tokens**
2. Copia tu **Account SID** (ej: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
3. Copia tu **Auth Token** (click en "Show" para verlo)

**Guárdalos en un lugar seguro** - los necesitarás para n8n.

### 4. Configurar Webhook en Twilio

1. En Twilio, ve a **Messaging** → **Try it out** → **Send a WhatsApp message**
2. Scroll down hasta **Sandbox Configuration**
3. En **When a message comes in**, pega tu URL de n8n:
   ```
   https://tu-n8n.com/webhook/whatsapp/food
   ```
4. Método: **HTTP POST**
5. Guarda los cambios

### 5. Configurar Credenciales en n8n

#### Opción A: HTTP Basic Auth (Recomendado)

1. En n8n, ve a **Credentials** → **New**
2. Busca **HTTP Basic Auth**
3. Completa:
   - **Name**: `Twilio Credentials`
   - **User**: Tu Account SID
   - **Password**: Tu Auth Token
4. Guarda

#### Opción B: Variables de Entorno

Agrega a tu archivo `.env`:

```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=tu_auth_token_aqui
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

### 6. Configurar Número en el Workflow

En el workflow de n8n, actualiza los nodos que envían mensajes:

**Nodo SendWhatsAppHelp y SendWhatsAppReply**:
- **From**: `whatsapp:+14155238886` (número del Sandbox)

Para producción, reemplaza con tu número de WhatsApp Business.

## 🚀 Producción: WhatsApp Business API

Para usar en producción (usuarios reales):

### 1. Solicitar Número de WhatsApp Business

1. En Twilio, ve a **Messaging** → **WhatsApp** → **Senders**
2. Click en **Request to enable your Twilio number for WhatsApp**
3. Completa el formulario con información de tu negocio
4. Espera aprobación de Meta (puede tomar varios días)

### 2. Configurar Plantillas de Mensajes

WhatsApp Business requiere plantillas pre-aprobadas para mensajes iniciados por el negocio:

1. Ve a **Messaging** → **WhatsApp** → **Message Templates**
2. Crea plantillas para tus mensajes
3. Espera aprobación de Meta

### 3. Actualizar Webhook

Una vez aprobado tu número:

1. Ve a **Messaging** → **WhatsApp** → **Senders**
2. Selecciona tu número
3. En **When a message comes in**, pega tu webhook de n8n
4. Guarda

## 🧪 Testing

### Probar el Webhook

1. Envía una foto de comida al número de WhatsApp Sandbox
2. Verifica en n8n que el webhook recibió el mensaje
3. Revisa los logs de Twilio en **Monitor** → **Logs** → **Messaging**

### Payload de Ejemplo

Twilio envía algo así:

```
From=whatsapp:+5491112345678
Body=almuerzo
NumMedia=1
MediaUrl0=https://api.twilio.com/2010-04-01/Accounts/.../Media/...
ProfileName=Juan Pérez
MessageSid=SMxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AccountSid=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

## 🔒 Seguridad

### Validar Requests de Twilio

Para producción, valida que los requests vengan de Twilio:

1. En n8n, agrega un nodo Function antes de ParseIncoming
2. Valida la firma X-Twilio-Signature:

```javascript
const crypto = require('crypto');

const authToken = $env.TWILIO_AUTH_TOKEN;
const signature = $headers['x-twilio-signature'];
const url = $webhookUrl;

// Construir string de validación
const params = Object.keys($json)
  .sort()
  .map(key => `${key}${$json[key]}`)
  .join('');

const data = url + params;
const expectedSignature = crypto
  .createHmac('sha1', authToken)
  .update(Buffer.from(data, 'utf-8'))
  .digest('base64');

if (signature !== expectedSignature) {
  throw new Error('Invalid Twilio signature');
}

return items;
```

## 💰 Costos

### Sandbox (Gratis)
- Ilimitado para testing
- Solo tú y números que agregues manualmente

### WhatsApp Business
- **Conversaciones iniciadas por el negocio**: ~$0.005 - $0.01 USD por mensaje
- **Conversaciones iniciadas por el usuario**: Gratis las primeras 1000/mes
- Varía por país

Ver precios actualizados: [twilio.com/whatsapp/pricing](https://www.twilio.com/whatsapp/pricing)

## 🐛 Troubleshooting

### El webhook no recibe mensajes

1. **Verifica que n8n sea accesible públicamente**
   ```bash
   curl https://tu-n8n.com/webhook/whatsapp/food
   ```

2. **Revisa logs de Twilio**
   - Ve a **Monitor** → **Logs** → **Errors**
   - Busca errores de webhook

3. **Verifica que el Sandbox esté activo**
   - Envía `join <palabra-clave>` nuevamente

### Mensajes no se envían

1. **Verifica credenciales**
   - Account SID y Auth Token correctos
   - Sin espacios extra

2. **Verifica formato del número**
   - Debe ser `whatsapp:+1234567890`
   - Sin guiones ni espacios

3. **Revisa límites de Twilio**
   - Cuenta trial tiene límites
   - Verifica en **Console** → **Settings** → **General**

## 📚 Recursos

- [Twilio WhatsApp Quickstart](https://www.twilio.com/docs/whatsapp/quickstart)
- [WhatsApp Business API](https://www.twilio.com/docs/whatsapp/api)
- [Twilio Console](https://console.twilio.com/)
- [Twilio Support](https://support.twilio.com/)

## ✅ Checklist de Configuración

- [ ] Cuenta de Twilio creada
- [ ] WhatsApp Sandbox configurado
- [ ] Account SID y Auth Token obtenidos
- [ ] Webhook configurado en Twilio
- [ ] Credenciales agregadas en n8n
- [ ] Test exitoso enviando foto al Sandbox
- [ ] Respuesta recibida en WhatsApp
