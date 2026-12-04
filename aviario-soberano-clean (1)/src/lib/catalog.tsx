import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import type { Product } from '../content'
import { fetchCatalog } from './supabase-catalog'

// The catalogue lives in Supabase and is the only source of truth. It is read
// on load, when the tab comes back into focus and every 10 seconds, so a change
// saved in the admin panel shows up on every device without a reload.

export const MAX_FEATURED = 3

interface CatalogState {
  products: Product[]
  featured: Product[]
  bySlug: (slug: string) => Product | undefined
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const Ctx = createContext<CatalogState | null>(null)

const LOAD_ERROR = 'Não foi possível carregar o catálogo do Supabase.'
const detail = (err: unknown) => (err instanceof Error && err.message ? ` ${err.message}` : '')

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const request = useRef(0)

  const refresh = useCallback(async () => {
    const id = ++request.current
    try {
      const remote = await fetchCatalog()
      if (id !== request.current) return
      setProducts(remote)
      setError(null)
    } catch (err) {
      if (id !== request.current) return
      setError(`${LOAD_ERROR}${detail(err)}`)
    } finally {
      if (id === request.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const tick = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const timer = window.setInterval(tick, 10_000)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [refresh])

  const featured = useMemo(() => products.slice(0, MAX_FEATURED), [products])
  const bySlug = useCallback((slug: string) => products.find((p) => p.slug === slug), [products])

  const value = useMemo<CatalogState>(
    () => ({ products, featured, bySlug, loading, error, refresh }),
    [products, featured, bySlug, loading, error, refresh],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCatalog(): CatalogState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCatalog outside CatalogProvider')
  return ctx
}
