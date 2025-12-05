/**
 * MergeData - Combina datos del mensaje con datos del usuario
 * 
 * Input: Datos de GetOrCreateUser (usuario de DB)
 * Output: Objeto combinado con incoming + user + userId
 */

const incoming = $('ParseIncoming').first().json;
const user = $input.all()[0].json;

return [{
  json: {
    ...incoming,
    user,
    userId: user.id
  }
}];

