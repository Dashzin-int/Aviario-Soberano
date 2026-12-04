import { brand, type Product } from '../content'
import { money } from './money'

/** One place builds every WhatsApp link, so the number never repeats in the UI. */
export const waLink = (message: string) =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(message)}`

export const waMessageLink = (message: string) => waLink(message)

export function productMessage(product: Product, sizeLabel: string, price: number, quantity = 1, cardPrice?: number) {
  const payment = ` — ${money(price)} no Pix/dinheiro${cardPrice != null ? ` (${money(cardPrice)} no cartão)` : ''}`
  const item = `*${product.name}* (${sizeLabel})${payment}${quantity > 1 ? ` × ${quantity}` : ''}`
  return `Olá! Vim pelo site do ${brand.name} e tenho interesse em ${item}. Está disponível?`
}

export function bagMessage(items: { product: Product; size: string; quantity: number; price: number }[], subtotal: number) {
  const lines = items.map((i) => `• ${i.quantity}× ${i.product.name} (${i.size}) — ${money(i.price * i.quantity)}`)
  return `Olá! Vim pelo site do ${brand.name} e gostaria de fechar este pedido:\n\n${lines.join('\n')}\n\nTotal estimado: ${money(subtotal)}\n\nPode me confirmar disponibilidade, entrega e pagamento?`
}
