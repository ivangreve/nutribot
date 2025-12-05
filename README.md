# 🍽️ WhatsApp Food Logger

Sistema automatizado de registro de comidas y seguimiento nutricional a través de WhatsApp, utilizando n8n, PostgreSQL y Google Gemini Vision AI.

## 🎯 Características

- ✅ **Onboarding automático** con cálculo Harris-Benedict
- ✅ **Análisis de comidas con IA** (Gemini Vision)
- ✅ **Tracking de macronutrientes** (proteínas, carbohidratos, grasas)
- ✅ **Estadísticas diarias, semanales y mensuales**
- ✅ **Menú interactivo** por WhatsApp
- ✅ **Objetivos personalizados** (perder/mantener/ganar peso)

## 🚀 Quick Start

### 1. Clonar el repositorio
```bash
git clone <repo-url>
cd food-n8n
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### 3. Iniciar con Docker
```bash
docker-compose up -d
```

### 4. Importar workflow en n8n
1. Abrir http://localhost:5678
2. Importar `workflows/whatsapp_food_logger_postgres.json`
3. Configurar credenciales (PostgreSQL, Twilio)
4. Activar workflow

> 💡 **Nota**: Las funciones del workflow están en archivos TypeScript separados en `/functions/`. Ver [TYPESCRIPT_FUNCTIONS.md](docs/TYPESCRIPT_FUNCTIONS.md) para más detalles.

## 📋 Requisitos

- Docker & Docker Compose
- Cuenta de Twilio (WhatsApp)
- API Key de Google Gemini
- ngrok (para desarrollo local)

## 🏗️ Arquitectura

```
WhatsApp → Twilio → n8n Webhook → Workflow
                                      ↓
                                  PostgreSQL
                                      ↓
                                  Vision API (Gemini)
```

### Workflow (23 nodos)

**Core (9 nodos):**
- Webhook, ParseIncoming, GetOrCreateUser, MergeData
- CheckOnboarding, HandleOnboarding, UpdateUser, SendMessage, ShowMenu

**Registro de Comida (7 nodos):**
- HasImage, VisionAPI, BuildMealRecord, SaveFood
- GetDayTotal, BuildFoodResponse, SendFoodResponse

**Menú y Comandos (7 nodos):**
- ProcessCommand, RouterCommand
- GetDailySummary, GetWeeklyStats, GetMonthlyStats
- GenerateStatsResponse, SendMenuResponse

## 📊 Base de Datos

### Tablas principales:
- `users` - Información de usuarios y objetivos nutricionales
- `food_logs` - Registro de comidas con macronutrientes
- `daily_summaries` - Resúmenes diarios

## 🎮 Uso

### Comandos disponibles:
- `menu` - Ver opciones
- `resumen` o `2` - Resumen del día
- `semanal` o `3` - Estadísticas semanales
- `mensual` o `4` - Estadísticas mensuales
- `perfil` o `5` - Ver/editar perfil
- Enviar foto - Registrar comida

### Ejemplo de uso:
```
Usuario: "Hola"
Bot: "¡Hola! Soy tu asistente nutricional. ¿Cuál es tu edad?"

[Completa onboarding con 6 preguntas]

Usuario: [envía foto] "200g de pollo"
Bot: "✅ Registrado: Pollo a la plancha
📊 Calorías: ~412 kcal
🥗 Macros: Proteínas: 78g...
🔥 Total de hoy: 412 / 2,213 kcal (19%)"
```

## 🔧 Desarrollo

### Estructura del proyecto:
```
food-n8n/
├── workflows/          # Workflows de n8n
├── functions/          # Código TypeScript modular
├── scripts/            # Scripts de generación
├── vision-api/         # API de análisis de imágenes
├── database/           # Schemas y migraciones
└── docs/              # Documentación adicional
```

### Regenerar workflow:
```bash
# Workflow base
python3 scripts/build-simple-workflow.py

# Agregar flujos de comida y menú
python3 scripts/add-food-and-menu-flows.py
```

## 📚 Documentación

- [START_HERE.md](START_HERE.md) - Guía de inicio rápido
- [DOCKER_SETUP.md](DOCKER_SETUP.md) - Configuración de Docker
- [docs/](docs/) - Documentación adicional

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📝 Licencia

MIT License - ver [LICENSE](LICENSE)

## 🙏 Agradecimientos

- n8n - Workflow automation
- Google Gemini - Vision AI
- Twilio - WhatsApp API
- PostgreSQL - Base de datos

---

**¿Preguntas?** Abre un issue en GitHub
