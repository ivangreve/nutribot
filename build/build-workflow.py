#!/usr/bin/env python3
"""
Build Workflow - Genera el workflow de n8n desde archivos fuente

Este script:
1. Lee los scripts JS desde src/scripts/
2. Lee las queries SQL desde src/sql/
3. Genera un workflow JSON completo con flujo de confirmación

Uso:
    python build/build-workflow.py
    
Output:
    dist/workflow.json
"""

import json
import os
import sys
from pathlib import Path
from datetime import datetime, timezone

# Rutas
PROJECT_ROOT = Path(__file__).parent.parent
SRC_DIR = PROJECT_ROOT / 'src'
SCRIPTS_DIR = SRC_DIR / 'scripts'
SQL_DIR = SRC_DIR / 'sql'
DIST_DIR = PROJECT_ROOT / 'dist'
CONFIG_FILE = PROJECT_ROOT / 'config.json'

def load_config() -> dict:
    """Carga la configuración desde config.json."""
    if not CONFIG_FILE.exists():
        print(f"⚠️  config.json no encontrado.")
        print(f"   Copiá config.template.json a config.json y completá tus datos:")
        print(f"   cp config.template.json config.json")
        sys.exit(1)
    
    with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

# Cargar configuración
CONFIG = load_config()
MESSAGING_PLATFORM = CONFIG.get('messaging_platform', 'telegram')
VISION_API_URL = CONFIG['vision_api']['url']
POSTGRES_CREDENTIALS = CONFIG['credentials']['postgres']

# Telegram
TELEGRAM_CREDENTIALS = CONFIG['credentials'].get('telegram', {})

# Twilio (legacy/opcional)
TWILIO_ACCOUNT_SID = CONFIG.get('twilio', {}).get('account_sid', '')
TWILIO_FROM_NUMBER = CONFIG.get('twilio', {}).get('from_number', '')
TWILIO_CREDENTIALS = CONFIG['credentials'].get('twilio', {})

def read_file(path: Path) -> str:
    """Lee un archivo y retorna su contenido."""
    if not path.exists():
        print(f"⚠️  Archivo no encontrado: {path}")
        return ""
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()

def read_script(name: str) -> str:
    """Lee un script JS."""
    return read_file(SCRIPTS_DIR / name)

def read_sql(name: str) -> str:
    """Lee una query SQL."""
    return read_file(SQL_DIR / name)

def create_node(node_id: str, name: str, node_type: str, position: list, 
                type_version: float = 1, parameters: dict = None, 
                credentials: dict = None) -> dict:
    """Crea un nodo base."""
    node = {
        "id": node_id,
        "name": name,
        "type": node_type,
        "typeVersion": type_version,
        "position": position,
        "parameters": parameters or {}
    }
    if credentials:
        node["credentials"] = credentials
    return node

def create_code_node(node_id: str, name: str, position: list, code: str) -> dict:
    """Crea un nodo Code con JavaScript."""
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.code",
        type_version=2,
        position=position,
        parameters={
            "jsCode": code,
            "mode": "runOnceForAllItems"
        }
    )

def create_postgres_node(node_id: str, name: str, position: list, query: str, 
                         always_output_data: bool = False) -> dict:
    """Crea un nodo PostgreSQL."""
    node = create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.postgres",
        type_version=2.5,
        position=position,
        parameters={
            "operation": "executeQuery",
            "query": query,
            "options": {}
        },
        credentials={
            "postgres": POSTGRES_CREDENTIALS
        }
    )
    if always_output_data:
        node["onError"] = "continueRegularOutput"
        node["alwaysOutputData"] = True
    return node

def create_telegram_trigger_node(node_id: str, name: str, position: list) -> dict:
    """Crea un nodo Telegram Trigger para recibir mensajes (polling mode)."""
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.telegramTrigger",
        type_version=1.1,
        position=position,
        parameters={
            "updates": ["message", "callback_query"],
            "additionalFields": {}
        },
        credentials={
            "telegramApi": TELEGRAM_CREDENTIALS
        }
    )

def create_telegram_send_node(node_id: str, name: str, position: list,
                               chat_id_expr: str, text_expr: str) -> dict:
    """Crea un nodo Telegram para enviar mensajes."""
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.telegram",
        type_version=1.2,
        position=position,
        parameters={
            "operation": "sendMessage",
            "chatId": chat_id_expr,
            "text": text_expr,
            "additionalFields": {
                "parse_mode": "Markdown"
            }
        },
        credentials={
            "telegramApi": TELEGRAM_CREDENTIALS
        }
    )

def create_telegram_get_file_node(node_id: str, name: str, position: list,
                                   file_id_expr: str) -> dict:
    """Crea un nodo HTTP Request para obtener info del archivo via API de Telegram."""
    bot_token = CONFIG.get('telegram', {}).get('bot_token', '')
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.httpRequest",
        type_version=4.2,
        position=position,
        parameters={
            "method": "GET",
            "url": f"https://api.telegram.org/bot{bot_token}/getFile",
            "sendQuery": True,
            "queryParameters": {
                "parameters": [
                    {"name": "file_id", "value": file_id_expr}
                ]
            },
            "options": {}
        }
    )

def create_twilio_node(node_id: str, name: str, position: list, 
                       to_expr: str, body_expr: str) -> dict:
    """Crea un nodo HTTP para enviar mensajes via Twilio (WhatsApp)."""
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.httpRequest",
        type_version=4.2,
        position=position,
        parameters={
            "method": "POST",
            "url": f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_ACCOUNT_SID}/Messages.json",
            "authentication": "genericCredentialType",
            "genericAuthType": "httpBasicAuth",
            "sendBody": True,
            "contentType": "form-urlencoded",
            "bodyParameters": {
                "parameters": [
                    {"name": "To", "value": to_expr},
                    {"name": "From", "value": TWILIO_FROM_NUMBER},
                    {"name": "Body", "value": body_expr}
                ]
            },
            "options": {}
        },
        credentials={
            "httpBasicAuth": TWILIO_CREDENTIALS
        }
    )

def create_send_message_node(node_id: str, name: str, position: list,
                              chat_id_expr: str, text_expr: str) -> dict:
    """Crea nodo de envío según la plataforma configurada."""
    if MESSAGING_PLATFORM == 'telegram':
        return create_telegram_send_node(node_id, name, position, chat_id_expr, text_expr)
    else:
        # WhatsApp/Twilio - usar chat_id como "to"
        return create_twilio_node(node_id, name, position, chat_id_expr, text_expr)

def create_if_node(node_id: str, name: str, position: list, 
                   condition_type: str, value1: str, operation: str = None, value2=None) -> dict:
    """Crea un nodo IF."""
    conditions = {}
    if condition_type == "boolean":
        conditions["boolean"] = [{"value1": value1, "value2": value2}]
    elif condition_type == "number":
        conditions["number"] = [{"value1": value1, "operation": operation, "value2": value2}]
    elif condition_type == "string":
        conditions["string"] = [{"value1": value1, "operation": operation, "value2": value2}]
    
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.if",
        type_version=1,
        position=position,
        parameters={"conditions": conditions}
    )

def create_switch_node(node_id: str, name: str, position: list, 
                       value_expr: str, rules: list, fallback: int = None) -> dict:
    """Crea un nodo Switch v3.2 con múltiples outputs."""
    # Switch v3.2 usa formato con output indices
    rules_config = []
    for i, rule in enumerate(rules):
        rules_config.append({
            "conditions": {
                "options": {"caseSensitive": True, "leftValue": ""},
                "conditions": [{
                    "leftValue": value_expr,
                    "rightValue": rule,
                    "operator": {"type": "string", "operation": "equals"}
                }],
                "combinator": "and"
            },
            "renameOutput": True,
            "outputKey": rule
        })
    
    params = {
        "rules": {"values": rules_config},
        "options": {
            "fallbackOutput": "extra" if fallback is not None else "none"
        }
    }
    
    return create_node(
        node_id=node_id,
        name=name,
        node_type="n8n-nodes-base.switch",
        type_version=3.2,
        position=position,
        parameters=params
    )

def build_workflow() -> dict:
    """Construye el workflow completo con flujo de confirmación."""
    
    print("📖 Leyendo archivos fuente...")
    
    # Leer scripts
    scripts = {
        'parse_incoming': read_script('parse-incoming.js'),
        'merge_data': read_script('merge-data.js'),
        'handle_onboarding': read_script('handle-onboarding.js'),
        'process_command': read_script('process-command.js'),
        'build_meal_record': read_script('build-meal-record.js'),
        'save_pending_meal': read_script('save-pending-meal.js'),
        'handle_meal_confirmation': read_script('handle-meal-confirmation.js'),
        'build_confirm_response': read_script('build-confirm-response.js'),
        'generate_stats': read_script('generate-stats.js'),
        'handle_edit_profile': read_script('handle-edit-profile.js'),
        'handle_delete_meal': read_script('handle-delete-meal.js'),
    }
    
    # Leer SQL
    sql = {
        'get_or_create_user': read_sql('get-or-create-user.sql'),
        'update_user': read_sql('update-user.sql'),
        'save_pending_meal': read_sql('save-pending-meal.sql'),
        'confirm_meal': read_sql('confirm-meal.sql'),
        'cancel_meal': read_sql('cancel-meal.sql'),
        'get_day_total': read_sql('get-day-total.sql'),
        'get_daily_summary': read_sql('get-daily-summary.sql'),
        'get_weekly_stats': read_sql('get-weekly-stats.sql'),
        'get_monthly_stats': read_sql('get-monthly-stats.sql'),
        'get_today_meals': read_sql('get-today-meals.sql'),
        'delete_meal': read_sql('delete-meal.sql'),
        'update_user_profile': read_sql('update-user-profile.sql'),
    }
    
    print("🔧 Construyendo nodos...")
    
    nodes = []
    
    # ============================================
    # ENTRADA - Telegram o WhatsApp
    # ============================================
    
    if MESSAGING_PLATFORM == 'telegram':
        # 1. Telegram Trigger
        nodes.append(create_telegram_trigger_node("telegram-trigger", "TelegramTrigger", [200, 300]))
    else:
        # 1. Webhook (WhatsApp/Twilio)
        nodes.append(create_node(
            node_id="webhook",
            name="Webhook",
            node_type="n8n-nodes-base.webhook",
            type_version=2,
            position=[200, 300],
            parameters={
                "httpMethod": "POST",
                "path": "whatsapp-food",
                "responseMode": "onReceived",
                "options": {}
            }
        ))
    
    # 2. ParseIncoming
    nodes.append(create_code_node("parse-incoming", "ParseIncoming", [400, 300], scripts['parse_incoming']))
    
    # 3. GetOrCreateUser
    nodes.append(create_postgres_node("get-or-create-user", "GetOrCreateUser", [600, 300], sql['get_or_create_user']))
    
    # 4. MergeData
    nodes.append(create_code_node("merge-data", "MergeData", [800, 300], scripts['merge_data']))
    
    # 5. CheckOnboarding
    nodes.append(create_if_node("check-onboarding", "CheckOnboarding", [1000, 300], 
                                "boolean", "={{ $json.user.onboarding_completed }}", value2=True))
    
    # ============================================
    # RAMA: ONBOARDING (output 1 = FALSE)
    # ============================================
    
    nodes.append(create_code_node("handle-onboarding", "HandleOnboarding", [1200, 550], scripts['handle_onboarding']))
    nodes.append(create_postgres_node("update-user", "UpdateUser", [1400, 550], sql['update_user']))
    nodes.append(create_send_message_node("send-onboarding-msg", "SendOnboardingMessage", [1600, 550],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $('HandleOnboarding').first().json.response }}"))
    
    # ============================================
    # RAMA: USUARIO ACTIVO (output 0 = TRUE)
    # Flujo de decisión por estado de conversación
    # ============================================
    
    # 6. CheckConfirmingState - ¿Está esperando confirmación?
    nodes.append(create_if_node("check-confirming", "CheckConfirmingState", [1200, 100],
                                "string", "={{ $json.user.conversation_state }}", "equal", "confirming_meal"))
    
    # CheckEditingState - ¿Está editando perfil?
    nodes.append(create_if_node("check-editing", "CheckEditingState", [1200, 300],
                                "string", "={{ $json.user.conversation_state }}", "startsWith", "editing_"))
    
    # CheckDeletingState - ¿Está eliminando comida? (incluye deleting_meal y confirming_delete)
    nodes.append(create_if_node("check-deleting", "CheckDeletingState", [1200, 450],
                                "string", "={{ $json.user.conversation_state }}", "contains", "delet"))
    
    # ============================================
    # RAMA: CONFIRMANDO COMIDA (output 0 = TRUE)
    # ============================================
    
    # HandleMealConfirmation
    nodes.append(create_code_node("handle-confirmation", "HandleMealConfirmation", [1400, -100], 
                                  scripts['handle_meal_confirmation']))
    
    # CheckIfConfirm - ¿Es confirmación?
    nodes.append(create_if_node("check-if-confirm", "CheckIfConfirm", [1600, -100],
                                "string", "={{ $json.action }}", "equal", "confirm"))
    
    # CheckIfCancel - ¿Es cancelación?
    nodes.append(create_if_node("check-if-cancel", "CheckIfCancel", [1800, -50],
                                "string", "={{ $json.action }}", "equal", "cancel"))
    
    # --- CONFIRM ---
    nodes.append(create_postgres_node("confirm-meal", "ConfirmMeal", [1800, -200], sql['confirm_meal']))
    nodes.append(create_postgres_node("get-day-total-confirm", "GetDayTotalConfirm", [2000, -200], sql['get_day_total']))
    nodes.append(create_code_node("build-confirm-response", "BuildConfirmResponse", [2200, -200], scripts['build_confirm_response']))
    nodes.append(create_send_message_node("send-confirm-response", "SendConfirmResponse", [2400, -200],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $json.response }}"))
    
    # --- CANCEL ---
    nodes.append(create_postgres_node("cancel-meal", "CancelMeal", [1800, -50], sql['cancel_meal']))
    nodes.append(create_send_message_node("send-cancel-response", "SendCancelResponse", [2000, -50],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $('HandleMealConfirmation').first().json.response }}"))
    
    # --- REANALYZE ---
    nodes.append(create_node(
        node_id="vision-api-reanalyze",
        name="VisionAPIReanalyze",
        node_type="n8n-nodes-base.httpRequest",
        type_version=4.2,
        position=[1800, 50],
        parameters={
            "method": "POST",
            "url": VISION_API_URL,
            "sendBody": True,
            "specifyBody": "json",
            "jsonBody": '={{ JSON.stringify({ "image_url": $json.imageUrl, "user_note": $json.combinedNote }) }}',
            "options": {"timeout": 30000}
        }
    ))
    # Después de reanalyze, vuelve a BuildMealRecord -> SavePendingMeal -> SendConfirmRequest
    
    # ============================================
    # RAMA: ESTADO IDLE (output 1 = FALSE de CheckConfirming)
    # ============================================
    
    # HasImage
    nodes.append(create_if_node("has-image", "HasImage", [1400, 200],
                                "number", "={{ $json.numMedia }}", "largerEqual", 1))
    
    # ============================================
    # RAMA: CON IMAGEN - NUEVO FLUJO CON CONFIRMACIÓN
    # ============================================
    
    if MESSAGING_PLATFORM == 'telegram':
        # GetTelegramFile - Obtener URL de la imagen desde Telegram
        # Usar $json.mediaUrl del input directo (viene de HasImage que pasa los datos de MergeData)
        nodes.append(create_telegram_get_file_node("get-telegram-file", "GetTelegramFile", [1500, 100],
                                                    "={{ $json.mediaUrl }}"))
        
        # Código para construir la URL completa de la imagen
        get_image_url_code = """
// Construir URL de la imagen de Telegram
const fileInfo = $input.all()[0].json;
const incoming = $('ParseIncoming').first().json;

// La API HTTP de Telegram devuelve { ok: true, result: { file_path: "..." } }
const botToken = '""" + CONFIG.get('telegram', {}).get('bot_token', '') + """';
const filePath = fileInfo.result?.file_path || fileInfo.file_path;
const imageUrl = filePath 
  ? `https://api.telegram.org/file/bot${botToken}/${filePath}`
  : null;

// Si hay error, loguearlo
if (!fileInfo.ok && fileInfo.error_code) {
  console.log('Telegram API error:', fileInfo.description);
}

return [{
  json: {
    ...incoming,
    imageUrl: imageUrl,
    telegramApiResponse: fileInfo
  }
}];
"""
        nodes.append(create_code_node("build-image-url", "BuildImageUrl", [1600, 100], get_image_url_code))
    
    # VisionAPI
    if MESSAGING_PLATFORM == 'telegram':
        vision_json_body = '={{ JSON.stringify({ "image_url": $json.imageUrl, "user_note": $("ParseIncoming").first().json.body }) }}'
        vision_position = [1700, 100]
    else:
        vision_json_body = '={{ JSON.stringify({ "image_url": $json.mediaUrl, "user_note": $json.body }) }}'
        vision_position = [1600, 100]
    
    nodes.append(create_node(
        node_id="vision-api",
        name="VisionAPI",
        node_type="n8n-nodes-base.httpRequest",
        type_version=4.2,
        position=vision_position,
        parameters={
            "method": "POST",
            "url": VISION_API_URL,
            "sendBody": True,
            "specifyBody": "json",
            "jsonBody": vision_json_body,
            "options": {"timeout": 30000}
        }
    ))
    
    # BuildMealRecord
    nodes.append(create_code_node("build-meal-record", "BuildMealRecord", [1800, 100], scripts['build_meal_record']))
    
    # SavePendingMeal (prepara mensaje de confirmación)
    nodes.append(create_code_node("save-pending-meal", "SavePendingMeal", [2000, 100], scripts['save_pending_meal']))
    
    # SavePendingMealDB (guarda en usuario)
    nodes.append(create_postgres_node("save-pending-meal-db", "SavePendingMealDB", [2200, 100], sql['save_pending_meal']))
    
    # SendConfirmRequest
    nodes.append(create_send_message_node("send-confirm-request", "SendConfirmRequest", [2400, 100],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $('SavePendingMeal').first().json.confirmationMessage }}"))
    
    # ============================================
    # RAMA: SIN IMAGEN (COMMANDS)
    # ============================================
    
    nodes.append(create_code_node("process-command", "ProcessCommand", [1600, 350], scripts['process_command']))
    
    nodes.append(create_switch_node("router-command", "RouterCommand", [1800, 350],
                                    "={{ $json.command }}", 
                                    ["daily_summary", "weekly_stats", "monthly_stats", "edit_profile", "delete_meal"], 
                                    fallback=5))
    
    # Stats queries
    nodes.append(create_postgres_node("get-daily-summary", "GetDailySummary", [2000, 200], sql['get_daily_summary']))
    nodes.append(create_postgres_node("get-weekly-stats", "GetWeeklyStats", [2000, 350], sql['get_weekly_stats']))
    nodes.append(create_postgres_node("get-monthly-stats", "GetMonthlyStats", [2000, 500], sql['get_monthly_stats']))
    
    nodes.append(create_code_node("generate-stats", "GenerateStats", [2200, 350], scripts['generate_stats']))
    
    nodes.append(create_send_message_node("send-command-response", "SendCommandResponse", [2400, 350],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $json.response }}"))
    
    # ============================================
    # RAMA: EDITAR PERFIL
    # ============================================
    
    # HandleEditProfile (cuando viene de comando o de estado editing_*)
    nodes.append(create_code_node("handle-edit-profile", "HandleEditProfile", [1400, 650], scripts['handle_edit_profile']))
    
    # UpdateUserProfile (actualiza perfil y recalcula si es necesario)
    nodes.append(create_postgres_node("update-user-profile", "UpdateUserProfile", [1600, 650], sql['update_user_profile']))
    
    # SendEditResponse
    nodes.append(create_send_message_node("send-edit-response", "SendEditResponse", [1800, 650],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $('HandleEditProfile').first().json.response }}"))
    
    # ============================================
    # RAMA: ELIMINAR COMIDA
    # ============================================
    
    # GetTodayMeals (obtiene comidas del día para mostrar lista)
    # always_output_data=True para que HandleDeleteMeal siempre reciba input aunque no haya comidas
    nodes.append(create_postgres_node("get-today-meals", "GetTodayMeals", [2000, 700], sql['get_today_meals'], always_output_data=True))
    
    # HandleDeleteMeal (procesa selección y confirmación)
    nodes.append(create_code_node("handle-delete-meal", "HandleDeleteMeal", [2200, 700], scripts['handle_delete_meal']))
    
    # CheckDeleteConfirmed - ¿Se confirmó la eliminación? (mealToDelete tiene id si hay que eliminar)
    nodes.append(create_if_node("check-delete-confirmed", "CheckDeleteConfirmed", [2400, 700],
                                "string", "={{ $json.mealToDelete?.id ? 'yes' : 'no' }}", "equal", "yes"))
    
    # DeleteMeal (elimina la comida de la DB)
    # always_output_data=True para asegurar que SendDeleteResponse siempre reciba input
    nodes.append(create_postgres_node("delete-meal", "DeleteMeal", [2600, 650], sql['delete_meal'], always_output_data=True))
    
    # UpdateDeleteState (actualiza estado cuando no se elimina)
    nodes.append(create_postgres_node("update-delete-state", "UpdateDeleteState", [2600, 750], 
                                      "{{ $json.updateQuery }}"))
    
    # SendDeleteResponse
    nodes.append(create_send_message_node("send-delete-response", "SendDeleteResponse", [2800, 700],
                                    "={{ $('ParseIncoming').first().json.chatId }}",
                                    "={{ $('HandleDeleteMeal').first().json.response }}"))
    
    # ============================================
    # CONEXIONES
    # ============================================
    
    print("🔗 Configurando conexiones...")
    
    # Conexión inicial según plataforma
    trigger_name = "TelegramTrigger" if MESSAGING_PLATFORM == 'telegram' else "Webhook"
    
    connections = {
        trigger_name: {"main": [[{"node": "ParseIncoming", "type": "main", "index": 0}]]},
        "ParseIncoming": {"main": [[{"node": "GetOrCreateUser", "type": "main", "index": 0}]]},
        "GetOrCreateUser": {"main": [[{"node": "MergeData", "type": "main", "index": 0}]]},
        "MergeData": {"main": [[{"node": "CheckOnboarding", "type": "main", "index": 0}]]},
        
        "CheckOnboarding": {"main": [
            [{"node": "CheckConfirmingState", "type": "main", "index": 0}],  # TRUE - onboarding completo
            [{"node": "HandleOnboarding", "type": "main", "index": 0}]       # FALSE - onboarding pendiente
        ]},
        
        # Onboarding
        "HandleOnboarding": {"main": [[{"node": "UpdateUser", "type": "main", "index": 0}]]},
        "UpdateUser": {"main": [[{"node": "SendOnboardingMessage", "type": "main", "index": 0}]]},
        
        # Check confirming state - Cadena de checks de estado
        "CheckConfirmingState": {"main": [
            [{"node": "HandleMealConfirmation", "type": "main", "index": 0}],  # TRUE - esperando confirmación
            [{"node": "CheckEditingState", "type": "main", "index": 0}]        # FALSE - check siguiente estado
        ]},
        
        "CheckEditingState": {"main": [
            [{"node": "HandleEditProfile", "type": "main", "index": 0}],       # TRUE - editando perfil
            [{"node": "CheckDeletingState", "type": "main", "index": 0}]       # FALSE - check siguiente estado
        ]},
        
        "CheckDeletingState": {"main": [
            [{"node": "GetTodayMeals", "type": "main", "index": 0}],           # TRUE - eliminando comida
            [{"node": "HasImage", "type": "main", "index": 0}]                  # FALSE - estado idle/normal
        ]},
        
        # Handle confirmation - Flujo con IFs explícitos
        "HandleMealConfirmation": {"main": [[{"node": "CheckIfConfirm", "type": "main", "index": 0}]]},
        
        "CheckIfConfirm": {"main": [
            [{"node": "ConfirmMeal", "type": "main", "index": 0}],      # TRUE = confirm
            [{"node": "CheckIfCancel", "type": "main", "index": 0}]     # FALSE = check cancel
        ]},
        
        "CheckIfCancel": {"main": [
            [{"node": "CancelMeal", "type": "main", "index": 0}],       # TRUE = cancel
            [{"node": "VisionAPIReanalyze", "type": "main", "index": 0}] # FALSE = reanalyze (default)
        ]},
        
        # Confirm flow
        "ConfirmMeal": {"main": [[{"node": "GetDayTotalConfirm", "type": "main", "index": 0}]]},
        "GetDayTotalConfirm": {"main": [[{"node": "BuildConfirmResponse", "type": "main", "index": 0}]]},
        "BuildConfirmResponse": {"main": [[{"node": "SendConfirmResponse", "type": "main", "index": 0}]]},
        
        # Cancel flow
        "CancelMeal": {"main": [[{"node": "SendCancelResponse", "type": "main", "index": 0}]]},
        
        # Reanalyze flow - goes back to BuildMealRecord
        "VisionAPIReanalyze": {"main": [[{"node": "BuildMealRecord", "type": "main", "index": 0}]]},
        
        # Edit profile flow
        "HandleEditProfile": {"main": [[{"node": "UpdateUserProfile", "type": "main", "index": 0}]]},
        "UpdateUserProfile": {"main": [[{"node": "SendEditResponse", "type": "main", "index": 0}]]},
        
        # Delete meal flow
        "GetTodayMeals": {"main": [[{"node": "HandleDeleteMeal", "type": "main", "index": 0}]]},
        "HandleDeleteMeal": {"main": [[{"node": "CheckDeleteConfirmed", "type": "main", "index": 0}]]},
        "CheckDeleteConfirmed": {"main": [
            [{"node": "DeleteMeal", "type": "main", "index": 0}],        # TRUE - eliminar comida
            [{"node": "UpdateDeleteState", "type": "main", "index": 0}]  # FALSE - solo actualizar estado
        ]},
        "DeleteMeal": {"main": [[{"node": "SendDeleteResponse", "type": "main", "index": 0}]]},
        "UpdateDeleteState": {"main": [[{"node": "SendDeleteResponse", "type": "main", "index": 0}]]},
        
        # Has image - conectar según plataforma
        "HasImage": {"main": [
            [{"node": "GetTelegramFile" if MESSAGING_PLATFORM == 'telegram' else "VisionAPI", "type": "main", "index": 0}],  # TRUE - tiene imagen
            [{"node": "ProcessCommand", "type": "main", "index": 0}]  # FALSE - sin imagen
        ]},
        
        # Telegram image processing (si aplica)
        **({"GetTelegramFile": {"main": [[{"node": "BuildImageUrl", "type": "main", "index": 0}]]},
            "BuildImageUrl": {"main": [[{"node": "VisionAPI", "type": "main", "index": 0}]]}} 
           if MESSAGING_PLATFORM == 'telegram' else {}),
        
        # Food flow (con confirmación)
        "VisionAPI": {"main": [[{"node": "BuildMealRecord", "type": "main", "index": 0}]]},
        "BuildMealRecord": {"main": [[{"node": "SavePendingMeal", "type": "main", "index": 0}]]},
        "SavePendingMeal": {"main": [[{"node": "SavePendingMealDB", "type": "main", "index": 0}]]},
        "SavePendingMealDB": {"main": [[{"node": "SendConfirmRequest", "type": "main", "index": 0}]]},
        
        # Command flow - switch por tipo de comando
        "ProcessCommand": {"main": [[{"node": "RouterCommand", "type": "main", "index": 0}]]},
        "RouterCommand": {"main": [
            [{"node": "GetDailySummary", "type": "main", "index": 0}],    # 0: daily_summary
            [{"node": "GetWeeklyStats", "type": "main", "index": 0}],     # 1: weekly_stats
            [{"node": "GetMonthlyStats", "type": "main", "index": 0}],    # 2: monthly_stats
            [{"node": "HandleEditProfile", "type": "main", "index": 0}],  # 3: edit_profile
            [{"node": "GetTodayMeals", "type": "main", "index": 0}],      # 4: delete_meal
            [{"node": "SendCommandResponse", "type": "main", "index": 0}] # 5: fallback (show_menu, unknown, etc)
        ]},
        "GetDailySummary": {"main": [[{"node": "GenerateStats", "type": "main", "index": 0}]]},
        "GetWeeklyStats": {"main": [[{"node": "GenerateStats", "type": "main", "index": 0}]]},
        "GetMonthlyStats": {"main": [[{"node": "GenerateStats", "type": "main", "index": 0}]]},
        "GenerateStats": {"main": [[{"node": "SendCommandResponse", "type": "main", "index": 0}]]}
    }
    
    # ============================================
    # WORKFLOW FINAL
    # ============================================
    
    workflow = {
        "name": "WhatsApp Food Logger",
        "nodes": nodes,
        "connections": connections,
        "pinData": {},
        "settings": {"executionOrder": "v1"},
        "staticData": None,
        "tags": [],
        "triggerCount": 0,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "versionId": "2"
    }
    
    return workflow

def main():
    """Función principal."""
    print("=" * 60)
    print("🔧 Build Workflow - Food Logger n8n")
    print("=" * 60)
    print()
    
    DIST_DIR.mkdir(exist_ok=True)
    
    try:
        workflow = build_workflow()
        
        output_path = DIST_DIR / 'workflow.json'
        print(f"\n💾 Guardando en {output_path}...")
        
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(workflow, f, indent=2, ensure_ascii=False)
        
        print("\n✅ Workflow generado exitosamente!")
        print(f"\n📊 Estadísticas:")
        print(f"   • Nodos: {len(workflow['nodes'])}")
        print(f"   • Conexiones: {len(workflow['connections'])}")
        print(f"\n📁 Archivo: {output_path}")
        print("\n🎯 Próximo paso:")
        print("   1. Importa el workflow en n8n")
        print("   2. Configura las credenciales")
        print(f"\n📝 Configuración usada:")
        print(f"   • Twilio SID: {TWILIO_ACCOUNT_SID[:10]}...{TWILIO_ACCOUNT_SID[-4:]}")
        print(f"   • Vision API: {VISION_API_URL}")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0

if __name__ == '__main__':
    exit(main())
