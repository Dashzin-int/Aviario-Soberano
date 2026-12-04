import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

import type { Product } from '../content'
import { useCatalog } from './catalog'
import { usePersistent } from './persist'

// The bag stays in this browser (orders are closed on WhatsApp, no checkout).

export interface CartLine {
  slug: string
  size: string
  quantity: number
}
export interface CartItem extends CartLine {
  product: Product
  price: number
}
export interface Toast {
  id: number
  message: string
  tone?: 'default' | 'success' | 'error'
}

interface StoreState {
  items: CartItem[]
  count: number
  subtotal: number
  add: (product: Product, size?: string, quantity?: number, openDrawer?: boolean) => void
  setQuantity: (slug: string, size: string, quantity: number) => void
  remove: (slug: string, size: string) => void
  clearCart: () => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  toasts: Toast[]
  toast: (message: string, tone?: Toast['tone']) => void
  dismissToast: (id: number) => void
}

const Ctx = createContext<StoreState | null>(null)
const isArray = (v: unknown): v is never[] => Array.isArray(v)
const same = (l: CartLine, slug: string, size: string) => l.slug === slug && l.size === size

export function StoreProvider({ children }: { children: ReactNode }) {
  const { bySlug } = useCatalog()
  const [lines, setLines] = usePersistent<CartLine[]>('aviario-bag', [], isArray)
  const [cartOpen, setCartOpen] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback(
    (message: string, tone: Toast['tone'] = 'default') => {
      const id = nextId.current++
      setToasts((t) => [...t.slice(-2), { id, message, tone }])
      window.setTimeout(() => dismissToast(id), 3600)
    },
    [dismissToast],
  )

  const add = useCallback(
    (product: Product, size = product.sizes[0].label, quantity = 1, openDrawer = true) => {
      setLines((prev) => {
        const hit = prev.find((l) => same(l, product.slug, size))
        if (hit) return prev.map((l) => (l === hit ? { ...l, quantity: Math.min(20, l.quantity + quantity) } : l))
        return [...prev, { slug: product.slug, size, quantity }]
      })
      if (openDrawer) setCartOpen(true)
      else toast(`${product.name} foi para a sacola`, 'success')
    },
    [setLines, toast],
  )
  const setQuantity = useCallback(
    (slug: string, size: string, quantity: number) =>
      setLines((prev) => (quantity <= 0 ? prev.filter((l) => !same(l, slug, size)) : prev.map((l) => (same(l, slug, size) ? { ...l, quantity: Math.min(20, quantity) } : l)))),
    [setLines],
  )
  const remove = useCallback((slug: string, size: string) => setLines((prev) => prev.filter((l) => !same(l, slug, size))), [setLines])
  const clearCart = useCallback(() => setLines([]), [setLines])

  const value = useMemo<StoreState>(() => {
    const items: CartItem[] = []
    for (const l of lines) {
      const product = bySlug(l.slug)
      const size = product?.sizes.find((s) => s.label === l.size)
      if (product && size) items.push({ ...l, product, price: size.price })
    }
    return {
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: Math.round(items.reduce((n, i) => n + i.quantity * i.price, 0) * 100) / 100,
      add,
      setQuantity,
      remove,
      clearCart,
      cartOpen,
      setCartOpen,
      toasts,
      toast,
      dismissToast,
    }
  }, [lines, cartOpen, toasts, add, setQuantity, remove, clearCart, toast, dismissToast, bySlug])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): StoreState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore outside StoreProvider')
  return ctx
}
