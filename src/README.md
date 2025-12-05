# 📁 Source Directory

Este directorio contiene todo el código fuente del workflow de n8n.

## 📂 Estructura

```
src/
├── scripts/           # Código JavaScript para nodos Code
│   ├── parse-incoming.js
│   ├── merge-data.js
│   ├── handle-onboarding.js
│   ├── process-command.js
│   ├── build-meal-record.js
│   ├── build-food-response.js
│   └── generate-stats.js
│
├── sql/               # Queries SQL para nodos PostgreSQL
│   ├── get-or-create-user.sql
│   ├── update-user.sql
│   ├── save-food.sql
│   ├── get-day-total.sql
│   ├── get-daily-summary.sql
│   ├── get-weekly-stats.sql
│   └── get-monthly-stats.sql
│
└── types.ts           # Definiciones de tipos TypeScript (referencia)
```

## 🔧 Scripts (JavaScript)

Los archivos en `scripts/` contienen el código que se ejecuta en los nodos **Code** de n8n.

| Archivo | Nodo n8n | Descripción |
|---------|----------|-------------|
| `parse-incoming.js` | ParseIncoming | Normaliza datos de Twilio |
| `merge-data.js` | MergeData | Combina mensaje + usuario |
| `handle-onboarding.js` | HandleOnboarding | Flujo de registro de usuario |
| `process-command.js` | ProcessCommand | Procesa comandos de texto |
| `build-meal-record.js` | BuildMealRecord | Construye registro de comida |
| `build-food-response.js` | BuildFoodResponse | Genera respuesta tras guardar |
| `generate-stats.js` | GenerateStats | Genera estadísticas formateadas |

## 🗄️ SQL (PostgreSQL)

Los archivos en `sql/` contienen las queries que se ejecutan en los nodos **PostgreSQL**.

| Archivo | Nodo n8n | Descripción |
|---------|----------|-------------|
| `get-or-create-user.sql` | GetOrCreateUser | UPSERT de usuario |
| `update-user.sql` | UpdateUser | Actualiza datos de usuario |
| `save-food.sql` | SaveFood | Inserta registro de comida |
| `get-day-total.sql` | GetDayTotal | Totales del día (tras guardar) |
| `get-daily-summary.sql` | GetDailySummary | Resumen diario (comando) |
| `get-weekly-stats.sql` | GetWeeklyStats | Estadísticas semanales |
| `get-monthly-stats.sql` | GetMonthlyStats | Estadísticas mensuales |

## 🔄 Workflow de Desarrollo

1. **Edita** los archivos en `scripts/` o `sql/`
2. **Genera** el workflow:
   ```bash
   python3 build/build-workflow.py
   ```
3. **Importa** `dist/workflow.json` en n8n

## ⚠️ Importante

- Los scripts usan la API de n8n (`$input`, `$json`, `$()`)
- Las queries SQL usan templates de n8n (`{{ $json.field }}`)
- No modificar el workflow directamente en n8n, siempre editar los fuentes

