/**
 * ParseIncoming - Normaliza los datos de entrada
 * 
 * Soporta:
 * - Telegram: message.text, message.from.id, message.photo[]
 * - WhatsApp/Twilio: Body, From, NumMedia, MediaUrl0
 * 
 * Output: Objeto normalizado { from, body, numMedia, mediaUrl, profileName, timestamp, platform }
 */

const item = $input.all()[0].json;

// Detectar plataforma
let platform = 'unknown';
let from = '';
let body = '';
let numMedia = 0;
let mediaUrl = null;
let profileName = null;
let chatId = null;

// === TELEGRAM ===
if (item.message || item.callback_query) {
  platform = 'telegram';
  const msg = item.message || item.callback_query?.message;
  
  if (msg) {
    // Chat ID (necesario para responder)
    chatId = msg.chat?.id || msg.from?.id;
    from = `telegram:${msg.from?.id}`;
    profileName = msg.from?.first_name || msg.from?.username || null;
    
    // Texto del mensaje
    body = msg.text || msg.caption || '';
    
    // Fotos (Telegram envía array de diferentes resoluciones)
    if (msg.photo && msg.photo.length > 0) {
      numMedia = 1;
      // Tomar la foto de mayor resolución (última del array)
      const bestPhoto = msg.photo[msg.photo.length - 1];
      // El file_id se usará para obtener la URL via API de Telegram
      // Limpiar cualquier espacio o newline que pueda haber
      mediaUrl = bestPhoto.file_id ? bestPhoto.file_id.toString().trim().replace(/\s+/g, '') : null;
    }
  }
}
// === WHATSAPP/TWILIO ===
else if (item.body?.From || item.From) {
  platform = 'whatsapp';
  const data = item.body || item;
  
  from = data.From;
  body = data.Body || '';
  numMedia = parseInt(data.NumMedia || '0', 10);
  mediaUrl = numMedia > 0 ? data.MediaUrl0 : null;
  profileName = data.ProfileName || null;
  chatId = data.From; // Para WhatsApp, el chatId es el número
}

return [{
  json: {
    platform,
    from,
    chatId,
    body,
    numMedia,
    mediaUrl,
    profileName,
    timestamp: new Date().toISOString()
  }
}];
