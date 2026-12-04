import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'

import type { Product } from '../content'
import { cx } from '../lib/cx'
import { money, priceLabel } from '../lib/money'
import { useStore } from '../lib/store'
import { ProductArt } from './ProductArt'
import { Button, IconButton } from './ui'

/** The small card used next to the catalogue headline. */
export function ProductCardCompact({ product, className }: { product: Product; className?: string }) {
  const { add } = useStore()
  const size = product.sizes[0]
  return (
    <article className={cx('group relative flex flex-col rounded-card border border-line bg-surface p-4 pt-3 transition-[transform,box-shadow] duration-300 ease-[var(--ease-soft)] hover:-translate-y-1 hover:shadow-card', className)}>
      <div className="mx-auto h-[122px] w-[132px] transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-105">
        <ProductArt product={product} />
      </div>
      <p className="mt-3 text-[22px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{priceLabel(size.price)}</p>
      <h3 className="mt-2 text-[15px] font-medium leading-[1.25] tracking-[-0.01em]">
        <Link to={`/product/${product.slug}`} className="line-clamp-2 after:absolute after:inset-0 after:rounded-card after:content-['']">
          {product.name}
        </Link>
      </h3>
      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        <p className="text-[12px] leading-[1.3] text-muted">
          {product.category}
          <br />
          {size.label}
        </p>
        <Button size="sm" className="relative z-10 h-10 px-4 text-[13px]" onClick={() => add(product)} aria-label={`Adicionar ${product.name} à sacola`}>
          Add
        </Button>
      </div>
    </article>
  )
}

/** Catalogue card: photo-led, hairline border, category and price in one glance. */
export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { add } = useStore()
  const size = product.sizes[0]
  return (
    <article className={cx('group relative flex flex-col', className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-surface-2 sm:aspect-[4/5]">
        <div className="absolute inset-[12%] transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-[1.04]">
          <ProductArt product={product} />
        </div>
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-pill bg-ink px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">{product.badge}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted">{product.category}</p>
        <h3 className="mt-1.5 font-display text-[19px] font-semibold leading-[1.15] tracking-[-0.025em]">
          <Link to={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted">{product.short}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-4">
          <p className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-baseline gap-2">
              <span className="text-[19px] font-semibold tracking-[-0.02em] tabular-nums">{priceLabel(size.price)}</span>
              <span className="text-[12.5px] text-muted">{size.price > 0 ? `${size.label} · Pix` : 'no WhatsApp'}</span>
            </span>
            {size.cardPrice != null && <span className="text-[12px] text-muted">{money(size.cardPrice)} no cartão</span>}
          </p>
          <IconButton label={`Adicionar ${product.name} à sacola`} tone="dark" size="sm" className="z-10 shrink-0" onClick={() => add(product)}>
            <ShoppingBag aria-hidden />
          </IconButton>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden>
      <div className="skeleton aspect-[4/5] rounded-card" />
      <div className="space-y-3 px-1 pb-2 pt-4">
        <div className="skeleton h-3 w-24 rounded-pill" />
        <div className="skeleton h-5 w-4/5 rounded-pill" />
        <div className="skeleton h-3 w-full rounded-pill" />
        <div className="skeleton h-6 w-20 rounded-pill" />
      </div>
    </div>
  )
}
