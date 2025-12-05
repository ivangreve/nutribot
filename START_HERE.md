# 🚀 EMPIEZA AQUÍ - Food Logger

## 👋 Bienvenido!

Este proyecto te permite registrar comidas vía WhatsApp y obtener estimaciones de calorías usando IA.

---

## ⚡ Quick Start (5 minutos con Docker)

### 1️⃣ Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar con tus credenciales
nano .env
```

**Variables requeridas:**
- `GEMINI_API_KEY` - API key de Google Gemini (gratis)
- `TWILIO_ACCOUNT_SID` - Account SID de Twilio
- `TWILIO_AUTH_TOKEN` - Auth Token de Twilio
- `TWILIO_WHATSAPP_NUMBER` - Número WhatsApp Sandbox
- `GOOGLE_SHEET_ID` - ID de tu Google Sheet

### 2️⃣ Iniciar Todo

```bash
./start.sh
```

Esto levanta:
- ✅ n8n (http://localhost:5678)
- ✅ Vision API (http://localhost:3000)
- ✅ PostgreSQL
- ✅ ngrok (túnel público)

### 3️⃣ Configurar Twilio

1. Copia la URL de ngrok que aparece en la terminal
2. Ve a [Twilio WhatsApp Sandbox](https://console.twilio.com/us1/develop/sms/try-it-out/whatsapp-learn)
3. En "When a message comes in", pega:
   ```
   https://tu-url-ngrok.ngrok-free.dev/webhook/whatsapp-food-webhook
   ```
4. Método: **POST**
5. Guarda

### 4️⃣ Activar Workflow en n8n

1. Abre http://localhost:5678 (admin/admin123)
2. Importa `workflows/whatsapp_food_logger_postgres.json`
3. Activa el workflow (botón "Active")

### 5️⃣ ¡Probar!

Envía una foto de comida al número de WhatsApp Sandbox.

---

## 🔄 Comandos Útiles

```bash
./start.sh    # Iniciar todo
./restart.sh  # Reiniciar todo
./stop.sh     # Detener todo
```

Ver más en **[COMANDOS.md](COMANDOS.md)**

---

## 📚 Documentación

### Para Empezar

- **[QUICK_START.md](docs/QUICK_START.md)** - Guía paso a paso (30 min)
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Resumen completo del proyecto

### Configuración de Servicios

- **[TWILIO_SETUP.md](docs/TWILIO_SETUP.md)** - Configurar WhatsApp
- **[GOOGLE_SHEETS_SETUP.md](docs/GOOGLE_SHEETS_SETUP.md)** - Configurar base de datos
- **[VISION_API_SETUP.md](docs/VISION_API_SETUP.md)** - Configurar análisis de imágenes

### Técnica

- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Arquitectura del sistema
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Guías de deployment

### Ejemplos y Ayuda

- **[EXAMPLES.md](docs/EXAMPLES.md)** - Casos de uso y ejemplos
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Cómo contribuir

---

## 📁 Estructura del Proyecto

```
food-n8n/
├── 📄 START_HERE.md              ← Estás aquí
├── 📄 README.md                  ← Documentación principal
├── 📄 PROJECT_SUMMARY.md         ← Resumen completo
├── 📄 ARCHITECTURE.md            ← Arquitectura técnica
├── 📄 DEPLOYMENT.md              ← Guías de deployment
│
├── 📂 workflows/
│   └── whatsapp_food_logger.json ← Workflow de n8n (IMPORTAR)
│
├── 📂 vision-api/
│   ├── server.js                 ← Servidor Vision API
│   ├── package.json              ← Dependencias
│   └── README.md                 ← Documentación
│
├── 📂 functions/
│   └── *.js                      ← Funciones para n8n
│
├── 📂 docs/
│   └── *.md                      ← Documentación detallada
│
└── 📂 scripts/
    └── *.sh                      ← Scripts de automatización
```

---

## ✅ Checklist Rápido

### Antes de Empezar

- [ ] Cuenta de n8n (cloud o self-hosted)
- [ ] Cuenta de Twilio
- [ ] Cuenta de Google
- [ ] API key de OpenAI

### Setup

- [ ] Proyecto clonado/descargado
- [ ] `./scripts/setup.sh` ejecutado
- [ ] `.env` configurado
- [ ] `vision-api/.env` configurado
- [ ] Vision API corriendo (`npm start`)

### n8n

- [ ] Workflow importado
- [ ] Credenciales configuradas
- [ ] Variables de entorno agregadas
- [ ] Workflow activado

### Servicios

- [ ] WhatsApp Sandbox activado
- [ ] Webhook configurado en Twilio
- [ ] Google Sheet creada con columnas correctas

### Testing

- [ ] Foto enviada al WhatsApp
- [ ] Respuesta recibida
- [ ] Datos guardados en Google Sheets

---

## 🎯 ¿Qué Puedes Hacer?

### Usuario Final

1. **Enviar foto de comida** → Recibir estimación de calorías
2. **Agregar notas** → "almuerzo", "post-gym", etc.
3. **Ver total del día** → Automático en cada respuesta
4. **Analizar datos** → En Google Sheets

### Desarrollador

1. **Personalizar mensajes** → Editar `functions/build-reply.js`
2. **Ajustar rangos** → Modificar ±20% en `build-meal-record.js`
3. **Agregar features** → Extender workflow en n8n
4. **Deployar** → Ver `DEPLOYMENT.md`

---

## 💰 Costos

### MVP (1000 fotos/mes)

- n8n Cloud: $20/mes
- Vision API (Railway): $5/mes
- OpenAI: $10-20/mes
- **Total: $35-45/mes**

### Self-Hosted (más económico)

- VPS: $6/mes
- OpenAI: $10-20/mes
- **Total: $16-26/mes**

---

## 🆘 ¿Necesitas Ayuda?

### Problemas Comunes

**El webhook no recibe mensajes**
→ Ver `docs/TWILIO_SETUP.md` sección Troubleshooting

**Vision API no responde**
→ Verificar que esté corriendo: `curl http://localhost:3000/health`

**No se guarda en Google Sheets**
→ Ver `docs/GOOGLE_SHEETS_SETUP.md` sección Troubleshooting

### Testing

```bash
# Test Vision API
./scripts/test-vision-api.sh

# Test con imagen de prueba
curl -X POST http://localhost:3000/estimate \
  -H "Content-Type: application/json" \
  -d '{"image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"}'
```

### Logs

```bash
# Vision API (si usas npm start)
# Ver output en consola

# Vision API (si usas PM2)
pm2 logs food-vision-api

# n8n
# Ver logs en la interfaz de n8n
```

---

## 🎉 Próximos Pasos

Una vez que tengas todo funcionando:

1. **Personaliza** los mensajes de respuesta
2. **Invita** a más usuarios al Sandbox
3. **Crea** un dashboard en Google Sheets
4. **Migra** a WhatsApp Business para producción
5. **Agrega** features (ver `docs/EXAMPLES.md`)

---

## 📖 Recursos

### Documentación Completa

- [README.md](README.md) - Documentación principal
- [docs/](docs/) - Guías detalladas
- [vision-api/README.md](vision-api/README.md) - Vision API docs

### Ejemplos

- [docs/EXAMPLES.md](docs/EXAMPLES.md) - Casos de uso
- [docs/TEST_PAYLOAD.json](docs/TEST_PAYLOAD.json) - Datos de prueba

### Comunidad

- Abre un issue en GitHub para preguntas
- Lee [CONTRIBUTING.md](CONTRIBUTING.md) para contribuir

---

## 🚀 ¡Listo para Empezar!

**Paso 1**: Lee [docs/QUICK_START.md](docs/QUICK_START.md)

**Paso 2**: Ejecuta `./scripts/setup.sh`

**Paso 3**: Sigue las instrucciones

**Paso 4**: ¡Envía tu primera foto de comida!

---

## 📊 Estado del Proyecto

✅ **100% Funcional y Listo para Usar**

- ✅ Workflow de n8n completo
- ✅ Vision API server funcional
- ✅ Documentación completa
- ✅ Scripts de automatización
- ✅ Ejemplos y casos de uso
- ✅ Guías de deployment

---

**¿Preguntas?** → Consulta la documentación en `docs/`

**¿Problemas?** → Abre un issue en GitHub

**¿Quieres contribuir?** → Lee [CONTRIBUTING.md](CONTRIBUTING.md)

---

**¡Disfruta tu Food Logger! 🍽️📊**
