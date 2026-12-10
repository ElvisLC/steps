/**
 * Configuración central de la marca Steps CCS.
 * ✏️ Cambia aquí el número de WhatsApp real antes de publicar.
 */
export const BRAND = {
  name: 'STEPS',
  fullName: 'Steps CCS',
  tagline: 'Streetwear · Basket · Running',
  whatsapp: '584140000000', // TODO: número real de Steps CCS (solo dígitos, sin + ni espacios)
  instagram: 'https://www.instagram.com/steps.ccs/',
  instagramHandle: '@steps.ccs',
  location: 'Calle Madrid, Las Mercedes · Caracas',
  currency: 'USD'
}

export const WA_DEFAULT_MESSAGE =
  '¡Hola Steps! 👟 Vi su página web y quiero información sobre sus zapatos.'

export function waLink(text = WA_DEFAULT_MESSAGE) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`
}

export const BUY_CONDITIONS = [
  'Pedidos después de las 6:00 PM se procesan al siguiente día en horario laboral.',
  'Pedidos de fin de semana se envían o entregan el lunes.',
  'Tienes 24 horas después de la entrega para reportar cualquier detalle.',
  'Los precios están en USD. El envío se calcula según el destino por WhatsApp.'
]
