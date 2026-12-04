import { ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { brand } from '../content'
import { useCatalog } from '../lib/catalog'
import { priceLabel } from '../lib/money'
import { useStore } from '../lib/store'
import { bagMessage } from '../lib/whatsapp'
import { Drawer } from './Drawer'
import { ProductArt } from './ProductArt'
import { WhatsAppLink } from './WhatsApp'
import { ButtonLink, EmptyState, IconButton, Stepper } from './ui'

export function CartDrawer() {
  const { cartOpen, setCartOpen, items, subtotal, count } = useStore()
  const close = () => setCartOpen(false)
  return (
    <Drawer
      open={cartOpen}
      onClose={close}
      title={count ? `Sua sacola (${count})` : 'Sua sacola'}
      footer={
        items.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-muted">Total estimado no Pix</span>
              <span className="text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{priceLabel(subtotal)}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-muted">No cartão os valores mudam. Frete, retirada e pagamento são combinados na conversa.</p>
            <WhatsAppLink message={bagMessage(items, subtotal)} size="lg" className="w-full" />
            <p className="text-center text-[12px] text-muted">Pedido para {brand.whatsappLabel}</p>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag aria-hidden />}
          title="Sua sacola está vazia"
          body="Escolha uma ração, uma gaiola ou um combo no catálogo. O pedido é fechado no WhatsApp com a gente."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to="/shop" onClick={close}>
                Ver catálogo
              </ButtonLink>
              <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e queria uma indicação." variant="secondary">
                Pedir indicação
              </WhatsAppLink>
            </div>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <CartLineRow key={`${item.slug}-${item.size}`} slug={item.slug} size={item.size} onNavigate={close} />
          ))}
        </ul>
      )}
    </Drawer>
  )
}

export function CartLineRow({ slug, size, onNavigate }: { slug: string; size: string; onNavigate?: () => void }) {
  const { items, setQuantity, remove } = useStore()
  const { bySlug } = useCatalog()
  const item = items.find((i) => i.slug === slug && i.size === size)
  const product = bySlug(slug)
  if (!item || !product) return null
  return (
    <li className="flex gap-4 rounded-[24px] bg-surface p-3">
      <Link to={`/product/${slug}`} onClick={onNavigate} className="grid size-[84px] shrink-0 place-items-center rounded-[18px] bg-surface-2 p-2" aria-label={product.name}>
        <ProductArt product={product} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/product/${slug}`} onClick={onNavigate} className="line-clamp-2 font-medium leading-snug hover:underline">
              {product.name}
            </Link>
            <p className="text-[13px] text-muted">{item.size}</p>
          </div>
          <IconButton label={`Remover ${product.name}`} tone="plain" size="sm" className="-mr-1 -mt-1 text-muted" onClick={() => remove(slug, size)}>
            <Trash2 aria-hidden />
          </IconButton>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <Stepper size="sm" label={`Quantidade de ${product.name}`} value={item.quantity} onChange={(q) => setQuantity(slug, size, q)} />
          <span className="font-semibold tabular-nums">{priceLabel(item.price * item.quantity)}</span>
        </div>
      </div>
    </li>
  )
}
