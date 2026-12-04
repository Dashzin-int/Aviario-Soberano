import { Check, PackageCheck, ShoppingBag, Store, Truck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'

import { ProductCard } from '../components/ProductCard'
import { ProductArt } from '../components/ProductArt'
import { WhatsAppLink } from '../components/WhatsApp'
import { Accordion, Badge, Breadcrumbs, Button, Chip, Container, SectionHeading, Stepper } from '../components/ui'
import { brand } from '../content'
import { useCatalog } from '../lib/catalog'
import { money, priceLabel } from '../lib/money'
import { useStore } from '../lib/store'
import { useTitle } from '../lib/title'
import { productMessage } from '../lib/whatsapp'
import { NotFound } from './NotFound'

export function ProductPage() {
  const { slug = '' } = useParams()
  const { bySlug } = useCatalog()
  const product = bySlug(slug)
  return product ? <ProductView key={product.slug} slug={product.slug} /> : <NotFound />
}

function ProductView({ slug }: { slug: string }) {
  const { bySlug, products } = useCatalog()
  const product = bySlug(slug)!
  useTitle(product.name)
  const { add } = useStore()
  const [size, setSize] = useState(product.sizes[0].label)
  const [quantity, setQuantity] = useState(1)
  const chosen = product.sizes.find((s) => s.label === size)!
  const related = products.filter((p) => p.slug !== slug && p.category === product.category).slice(0, 4)
  const message = productMessage(product, chosen.label, chosen.price, quantity, chosen.cardPrice)
  const details = [
    product.specs.length > 0 && {
      q: 'Detalhes e especificações',
      a: (
        <dl className="space-y-3">
          {product.specs.map((s) => (
            <div key={s.label} className="grid gap-1 sm:grid-cols-[140px_1fr]">
              <dt className="font-medium text-ink">{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    product.howTo && { q: 'Como usar', a: product.howTo },
    product.care && { q: 'Cuidados', a: product.care },
    {
      q: 'Entrega e retirada',
      a: `Entregamos em Paranaguá e região e combinamos o frete no WhatsApp. Você também pode retirar na loja: ${brand.address}. ${brand.hours}.`,
    },
    product.ideal && { q: 'Para quem é', a: product.ideal },
  ].filter(Boolean) as { q: string; a: ReactNode }[]

  return (
    <>
      <Container className="mt-6">
        <Breadcrumbs
          items={[
            { label: 'Início', to: '/' },
            { label: 'Catálogo', to: '/shop' },
            { label: product.category, to: `/shop?category=${encodeURIComponent(product.category)}` },
            { label: product.name },
          ]}
        />
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <div className="relative aspect-[4/5] overflow-hidden rounded-panel bg-surface-2 shadow-card sm:aspect-[16/11] lg:sticky lg:top-6 lg:h-[620px]">
            <div className="absolute inset-[10%] animate-float">
              <ProductArt product={product} />
            </div>
            {product.badge && (
              <Badge tone="dark" className="absolute left-6 top-6">
                {product.badge}
              </Badge>
            )}
          </div>

          <div className="pb-4">
            <p className="text-[14px] font-medium text-muted">{product.category}</p>
            <h1 className="mt-2 text-balance text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[48px]">{product.name}</h1>
            <p className="mt-4 text-pretty text-[18px] leading-relaxed text-ink-2">{product.description}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {product.specs.slice(0, 2).map((s) => (
                <Badge key={s.label}>{s.value}</Badge>
              ))}
            </div>

            {product.sizes.length > 1 && (
              <fieldset className="mt-8">
                <legend className="mb-3 text-[14px] font-medium text-ink-2">Escolha o tamanho</legend>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <Chip key={s.label} selected={size === s.label} onClick={() => setSize(s.label)} className="h-12 px-5">
                      {s.label}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-[36px] font-semibold tracking-[-0.03em] tabular-nums">{priceLabel(chosen.price)}</p>
              <p className="text-[14px] text-muted">{chosen.price > 0 ? `${chosen.label} · no Pix ou dinheiro` : 'Confirme o valor no WhatsApp'}</p>
              {chosen.cardPrice != null && <p className="w-full text-[13px] text-muted">{money(chosen.cardPrice)} no cartão de crédito ou débito</p>}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Stepper label="Quantidade" value={quantity} onChange={setQuantity} />
              <WhatsAppLink message={message} size="lg" className="min-w-0 grow basis-40">
                Pedir no WhatsApp
              </WhatsAppLink>
              <Button variant="secondary" size="md" className="px-5" onClick={() => add(product, size, quantity)}>
                <ShoppingBag aria-hidden /> Sacola
              </Button>
            </div>

            <ul className="mt-6 grid gap-2 text-[14px] text-ink-2 sm:grid-cols-3">
              <li className="flex items-center gap-2 rounded-field bg-surface px-4 py-3">
                <Truck className="size-4 shrink-0" aria-hidden /> Entrega em Paranaguá
              </li>
              <li className="flex items-center gap-2 rounded-field bg-surface px-4 py-3">
                <Store className="size-4 shrink-0" aria-hidden /> Retirada na loja
              </li>
              <li className="flex items-center gap-2 rounded-field bg-surface px-4 py-3">
                <PackageCheck className="size-4 shrink-0" aria-hidden /> Estoque conferido
              </li>
            </ul>

            <div className="mt-8">
              <Accordion defaultOpen={0} items={details} />
            </div>

            <ul className="mt-6 space-y-2 text-[14px] text-muted">
              {['Pedido confirmado na conversa, sem cadastro.', 'Dúvidas sobre tamanho ou uso? A gente responde antes de você pagar.'].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <Container className="mt-24">
          <SectionHeading eyebrow={`Mais em ${product.category}`} title="Quem vê este item também leva" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </Container>
      )}
    </>
  )
}
