export const fmtUSD = (n) => `$${Number(n || 0).toFixed(2)}`

export function saludo() {
  const hour = Number(
    new Intl.DateTimeFormat('es-VE', { timeZone: 'America/Caracas', hour: 'numeric', hour12: false }).format(new Date())
  )
  if (hour >= 18 || hour < 5) return 'Buenas noches'
  if (hour >= 12) return 'Buenas tardes'
  return 'Buenos días'
}

/**
 * Construye el mensaje de pedido formateado para WhatsApp.
 * @param {Array<{name:string,size?:string,quantity:number,price:number}>} items
 */
export function buildOrderMessage(items) {
  const lines = items.map((it) => {
    const sizePart = it.size ? ` — Talla: ${it.size} US` : ''
    return `- ${it.name}${sizePart} × ${it.quantity} — ${fmtUSD(it.price * it.quantity)}`
  })
  const total = items.reduce((s, it) => s + it.price * it.quantity, 0)
  const count = items.reduce((s, it) => s + it.quantity, 0)
  return [
    `¡Hola Steps! 👟 ${saludo()}, quiero hacer este pedido:`,
    '',
    ...lines,
    '',
    `Total: ${fmtUSD(total)} (${count} ${count === 1 ? 'par' : 'pares'})`,
    '',
    'Nombre:',
    'Zona de entrega o retiro:'
  ].join('\n')
}

export function singleProductMessage(product, size, quantity) {
  const lines = [
    `¡Hola Steps! 👟 ${saludo()}, me interesa este modelo:`,
    '',
    `- ${product.brand} ${product.name}${size ? ` — Talla: ${size} US` : ''}`,
    `- Cantidad: ${quantity} — ${fmtUSD((product.finalPrice ?? product.price) * quantity)}`,
    '',
    '¿Está disponible?',
    '',
    'Nombre:'
  ]
  return lines.join('\n')
}
