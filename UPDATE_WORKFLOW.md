# Cómo Actualizar el Workflow

## 🎯 Resumen

El código de las funciones está en `/functions/*.ts`. Para que n8n use ese código, sigue estos pasos:

## 📝 Primera Vez (Setup Inicial)

1. **Sincroniza funciones al workflow JSON**:
   ```bash
   python3 scripts/sync-functions-to-workflow.py
   ```

2. **Importa en n8n**:
   - Abre http://localhost:5678
   - Si existe un workflow viejo, elimínalo
   - Click en "Import from File"
   - Selecciona: `workflows/whatsapp_food_logger_postgres.json`

3. **Verifica**:
   - Abre el nodo HandleOnboarding
   - Deberías ver ~170 líneas de código
   - Mode debe ser "Run Once for Each Item"

## 🔄 Actualizaciones Futuras

Cada vez que edites archivos en `/functions/`:

### Opción A: Reimportar (Más Confiable)
```bash
# 1. Sincronizar
python3 scripts/sync-functions-to-workflow.py

# 2. En n8n:
#    - Elimina el workflow
#    - Importa workflows/whatsapp_food_logger_postgres.json
```

### Opción B: Actualizar Manualmente
```bash
# 1. Sincronizar
python3 scripts/sync-functions-to-workflow.py

# 2. En n8n, en cada nodo Code:
#    - Copia el contenido del archivo .ts correspondiente
#    - Pégalo en el nodo
#    - Guarda
```

## 📁 Mapeo de Archivos

| Archivo TypeScript | → | Nodo en n8n |
|-------------------|---|-------------|
| `functions/handle-onboarding.ts` | → | HandleOnboarding |
| `functions/build-meal-record.ts` | → | BuildMealRecord |
| `functions/build-reply.ts` | → | BuildFoodResponse |
| `functions/handle-menu.ts` | → | ProcessCommand |
| `functions/generate-stats.ts` | → | GenerateStatsResponse |

## ⚠️ Importante

- n8n **NO lee archivos automáticamente**
- n8n guarda workflows en su propia base de datos
- Siempre debes sincronizar + reimportar/actualizar
- El archivo JSON es la "fuente de verdad" para importar

## 🚀 Script Rápido

```bash
# Todo en uno (sincroniza + reinicia n8n)
./sync-and-restart.sh

# Luego reimporta manualmente en n8n
```
