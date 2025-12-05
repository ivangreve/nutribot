# 🏠 n8n Local Setup

Guía para correr n8n localmente y conectarlo con Twilio WhatsApp.

## 🎯 Opciones de n8n

### Opción 1: n8n Local (Desarrollo) ⭐ Recomendado

**Ventajas**:
- ✅ Gratis
- ✅ Control total
- ✅ Desarrollo rápido
- ✅ No requiere internet para editar workflows

**Desventajas**:
- ❌ Requiere túnel (ngrok/localtunnel) para webhooks
- ❌ No está siempre disponible

### Opción 2: n8n Cloud (Producción)

**Ventajas**:
- ✅ Siempre disponible
- ✅ SSL automático
- ✅ Backups automáticos
- ✅ No requiere túnel

**Desventajas**:
- ❌ Costo: $20-50/mes

### Opción 3: n8n Self-Hosted (Avanzado)

**Ventajas**:
- ✅ Control total
- ✅ Siempre disponible
- ✅ Más económico que Cloud

**Desventajas**:
- ❌ Requiere VPS
- ❌ Requiere configuración de SSL

---

## 🚀 Setup n8n Local

### 1. Instalar n8n

```bash
# Con npm (recomendado)
npm install -g n8n

# O con Docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

### 2. Iniciar n8n

```bash
n8n start
```

n8n estará disponible en: `http://localhost:5678`

### 3. Crear Túnel para Webhooks

Twilio necesita una URL pública para enviar webhooks. Opciones:

#### Opción A: ngrok (Recomendado)

```bash
# Instalar ngrok
brew install ngrok

# O descargar de https://ngrok.com/download

# Crear túnel
ngrok http 5678
```

Obtendrás una URL como: `https://abc123.ngrok.io`

**Tu webhook URL será**: `https://abc123.ngrok.io/webhook/whatsapp/food`

#### Opción B: localtunnel

```bash
# Instalar
npm install -g localtunnel

# Crear túnel
lt --port 5678 --subdomain mi-n8n
```

URL: `https://mi-n8n.loca.lt`

#### Opción C: Cloudflare Tunnel (Gratis y Permanente)

```bash
# Instalar cloudflared
brew install cloudflare/cloudflare/cloudflared

# Crear túnel
cloudflared tunnel --url http://localhost:5678
```

### 4. Configurar Variables de Entorno

Edita tu `.env`:

```bash
# n8n LOCAL con ngrok
N8N_WEBHOOK_URL=https://abc123.ngrok.io/webhook/whatsapp/food

# Vision API local
VISION_API_URL=http://localhost:3000
```

### 5. Importar Workflow

1. Abre n8n: `http://localhost:5678`
2. Click en **Import from File**
3. Selecciona `workflows/whatsapp_food_logger.json`
4. Configura credenciales

### 6. Configurar Twilio

En Twilio WhatsApp Sandbox:

1. Ve a **Messaging** → **Try it out** → **Send a WhatsApp message**
2. En **When a message comes in**, pega tu URL de ngrok:
   ```
   https://abc123.ngrok.io/webhook/whatsapp/food
   ```
3. Método: **POST**
4. Guarda

---

## 🔧 Configuración Completa

### Estructura de URLs

```
┌─────────────────────────────────────────────────────────┐
│                    DESARROLLO LOCAL                      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Usuario (WhatsApp)                                      │
│       ↓                                                  │
│  Twilio                                                  │
│       ↓                                                  │
│  ngrok (https://abc123.ngrok.io)                        │
│       ↓                                                  │
│  n8n Local (http://localhost:5678)                      │
│       ↓                                                  │
│  Vision API Local (http://localhost:3000)               │
│       ↓                                                  │
│  OpenAI                                                  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Variables de Entorno (.env)

```bash
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Google Sheets
GOOGLE_SHEET_ID=1ABC...XYZ

# Vision API LOCAL
VISION_API_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=sk-...

# n8n LOCAL con ngrok
N8N_WEBHOOK_URL=https://abc123.ngrok.io/webhook/whatsapp/food
```

---

## 🎯 Workflow Completo Local

### Terminal 1: n8n

```bash
n8n start
```

### Terminal 2: Vision API

```bash
cd vision-api
npm run dev
```

### Terminal 3: ngrok

```bash
ngrok http 5678
```

### Configurar en Twilio

Usa la URL de ngrok en Twilio:
```
https://abc123.ngrok.io/webhook/whatsapp/food
```

---

## 🔄 Cada Vez que Inicies

### Problema: ngrok cambia la URL

Cada vez que reinicias ngrok, la URL cambia:
- Antes: `https://abc123.ngrok.io`
- Ahora: `https://xyz789.ngrok.io`

**Solución 1: ngrok con cuenta gratuita (URL fija)**

```bash
# Registrarse en ngrok.com
ngrok authtoken TU_AUTH_TOKEN

# Usar dominio fijo (requiere cuenta)
ngrok http 5678 --domain=mi-n8n.ngrok-free.app
```

**Solución 2: Cloudflare Tunnel (URL permanente)**

```bash
# Primera vez: crear túnel
cloudflared tunnel create mi-n8n

# Configurar
cloudflared tunnel route dns mi-n8n n8n.tudominio.com

# Iniciar (siempre la misma URL)
cloudflared tunnel run mi-n8n
```

**Solución 3: Actualizar Twilio cada vez**

Cada vez que cambies la URL de ngrok:
1. Ve a Twilio Sandbox settings
2. Actualiza el webhook con la nueva URL

---

## 🐛 Troubleshooting

### n8n no inicia

```bash
# Ver logs
n8n start --log-level debug

# Limpiar cache
rm -rf ~/.n8n/cache

# Reinstalar
npm uninstall -g n8n
npm install -g n8n
```

### ngrok no funciona

```bash
# Verificar que n8n esté corriendo
curl http://localhost:5678

# Verificar ngrok
curl https://abc123.ngrok.io
```

### Twilio no envía al webhook

1. **Verifica la URL en Twilio**:
   - Debe ser la URL de ngrok completa
   - Debe terminar en `/webhook/whatsapp/food`

2. **Verifica logs de Twilio**:
   - Ve a Monitor → Logs → Messaging
   - Busca errores de webhook

3. **Verifica logs de n8n**:
   - En la interfaz de n8n, ve a Executions
   - Revisa si el webhook recibió el request

### Vision API no responde

```bash
# Verificar que esté corriendo
curl http://localhost:3000/health

# Ver logs
cd vision-api
npm run dev
```

---

## 📊 Comparación de Opciones

| Característica | n8n Local + ngrok | n8n Cloud | n8n Self-Hosted |
|----------------|-------------------|-----------|-----------------|
| **Costo** | Gratis | $20-50/mes | $6-10/mes (VPS) |
| **Setup** | Fácil | Muy fácil | Medio |
| **Disponibilidad** | Solo cuando corre | 24/7 | 24/7 |
| **URL** | Cambia (ngrok free) | Fija | Fija |
| **SSL** | Automático (ngrok) | Automático | Manual |
| **Backups** | Manual | Automático | Manual |
| **Desarrollo** | ⭐ Ideal | No ideal | Bueno |
| **Producción** | ❌ No | ⭐ Ideal | Bueno |

---

## 🚀 Recomendación

### Para Desarrollo/Testing:
✅ **n8n Local + ngrok**
- Gratis
- Rápido para iterar
- Fácil de debuggear

### Para Producción:
✅ **n8n Cloud** (si tienes presupuesto)
- Sin complicaciones
- Siempre disponible
- Soporte oficial

✅ **n8n Self-Hosted** (si quieres ahorrar)
- Más económico
- Control total
- Requiere conocimientos técnicos

---

## 📝 Configuración Recomendada

### .env para Desarrollo Local

```bash
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Google Sheets
GOOGLE_SHEET_ID=1ABC...XYZ

# Vision API LOCAL
VISION_API_URL=http://localhost:3000

# OpenAI
OPENAI_API_KEY=sk-...

# n8n LOCAL con ngrok
N8N_WEBHOOK_URL=https://abc123.ngrok.io/webhook/whatsapp/food

# Zona horaria
TZ=America/Argentina/Buenos_Aires
```

### .env para Producción

```bash
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890  # Número Business

# Google Sheets
GOOGLE_SHEET_ID=1ABC...XYZ

# Vision API CLOUD
VISION_API_URL=https://vision-api.railway.app

# OpenAI
OPENAI_API_KEY=sk-...

# n8n CLOUD
N8N_WEBHOOK_URL=https://tu-instancia.app.n8n.cloud/webhook/whatsapp/food

# Zona horaria
TZ=America/Argentina/Buenos_Aires
```

---

## ✅ Checklist Setup Local

- [ ] n8n instalado (`npm install -g n8n`)
- [ ] n8n iniciado (`n8n start`)
- [ ] ngrok instalado
- [ ] ngrok corriendo (`ngrok http 5678`)
- [ ] Vision API corriendo (`npm run dev`)
- [ ] Workflow importado en n8n
- [ ] Credenciales configuradas en n8n
- [ ] Webhook configurado en Twilio con URL de ngrok
- [ ] Test enviando foto por WhatsApp

---

**¡Listo para desarrollar localmente!** 🎉

Para cualquier duda, consulta la documentación o abre un issue.
