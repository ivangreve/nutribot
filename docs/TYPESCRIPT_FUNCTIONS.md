# Funciones TypeScript en n8n

Este proyecto usa **archivos TypeScript separados** para las funciones de los nodos Code en n8n, en lugar de tener el código embebido en el workflow JSON.

## 📁 Estructura

```
functions/
├── handle-onboarding.ts      → Nodo: HandleOnboarding
├── build-meal-record.ts      → Nodo: BuildMealRecord
├── build-reply.ts            → Nodo: BuildFoodResponse
├── handle-menu.ts            → Nodo: ProcessCommand
├── generate-stats.ts         → Nodo: GenerateStatsResponse
├── types.ts                  → Tipos compartidos
└── README.md                 → Documentación de funciones
```

## ✅ Ventajas de Este Enfoque

1. **Type Safety**: TypeScript detecta errores en tiempo de desarrollo
2. **Reutilización**: Código compartido entre funciones
3. **Versionamiento**: Git tracking limpio de cambios
4. **IDE Support**: Autocompletado, refactoring, etc.
5. **Testing**: Más fácil escribir tests unitarios
6. **Documentación**: JSDoc y comentarios mejor organizados

## 🔄 Workflow de Desarrollo

### 1. Editar Funciones TypeScript

```bash
# Edita cualquier archivo en /functions/
code functions/handle-onboarding.ts
```

### 2. Sincronizar al Workflow JSON

```bash
# Ejecuta el script de sincronización
python3 scripts/sync-functions-to-workflow.py
```

Este script:
- ✅ Lee todos los archivos TypeScript de `/functions/`
- ✅ Actualiza los nodos Code correspondientes en el workflow JSON
- ✅ Preserva el resto de la configuración del workflow

### 3. Aplicar Cambios en n8n

**Opción A: Reiniciar n8n (Recomendado)**
```bash
docker-compose restart n8n
```

**Opción B: Reimportar Workflow**
1. Abre n8n en el navegador
2. Ve a Workflows → Import
3. Selecciona `workflows/whatsapp_food_logger_postgres.json`
4. Confirma la importación

## 📝 Mapeo de Archivos a Nodos

| Archivo TypeScript | Nodo en n8n | Descripción |
|-------------------|-------------|-------------|
| `handle-onboarding.ts` | HandleOnboarding | Maneja el flujo de onboarding de usuarios |
| `build-meal-record.ts` | BuildMealRecord | Construye el registro de comida desde Vision API |
| `build-reply.ts` | BuildFoodResponse | Genera respuesta de confirmación de comida |
| `handle-menu.ts` | ProcessCommand | Procesa comandos de texto del menú |
| `generate-stats.ts` | GenerateStatsResponse | Genera estadísticas diarias/semanales/mensuales |

## 🎯 Convenciones de Código

### Modo de Ejecución

Los nodos Code usan **"Run Once for Each Item"**, por lo tanto:

```typescript
// ✅ CORRECTO - Acceso a datos
const user = $json.user;
const message = $json.body;

// ✅ CORRECTO - Return
return {
  field1: value1,
  field2: value2,
  // ... más campos
};
```

```typescript
// ❌ INCORRECTO - No usar en modo "Run Once for Each Item"
const data = $input.all()[0].json;  // ❌
return [{ json: {...} }];           // ❌
```

### Tipos

Usa los tipos definidos en `types.ts`:

```typescript
import type { User, MealRecord, VisionAPIResponse } from './types';

const user: User = $json.user;
```

### Comentarios

Documenta las funciones con JSDoc:

```typescript
/**
 * HandleOnboarding - Maneja el flujo de onboarding
 * 
 * @description Guía al usuario a través de preguntas para recopilar
 * edad, sexo, peso, altura, nivel de actividad y objetivo.
 * Calcula BMR, TDEE y macros usando Harris-Benedict.
 * 
 * @input user - Objeto de usuario desde la DB
 * @input body - Mensaje del usuario
 * @output response - Mensaje a enviar
 * @output nextState - Siguiente estado de conversación
 * @output updateData - Datos a actualizar en la DB
 */
```

## 🔧 Troubleshooting

### Error: "$json is not defined"

**Causa**: El nodo está en modo "Run Once for All Items"

**Solución**: Cambiar a "Run Once for Each Item" en n8n

### Error: "Code doesn't return an object"

**Causa**: Estás retornando un array `[{...}]` en lugar de un objeto

**Solución**: Cambiar `return [{json: {...}}]` a `return {...}`

### Los cambios no se reflejan en n8n

**Solución**: 
1. Ejecuta `python3 scripts/sync-functions-to-workflow.py`
2. Reinicia n8n: `docker-compose restart n8n`

## 🚀 Automatización Futura

Considera agregar:

1. **Pre-commit hook**: Sincroniza automáticamente antes de cada commit
2. **Watch mode**: Script que detecta cambios y sincroniza automáticamente
3. **CI/CD**: Valida que workflow JSON esté sincronizado con archivos TS

## 📚 Referencias

- [n8n Code Node Documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Proyecto README](../README.md)
