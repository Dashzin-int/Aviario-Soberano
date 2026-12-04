import { Search, SlidersHorizontal } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { ProductCard } from '../components/ProductCard'
import { WhatsAppLink } from '../components/WhatsApp'
import { Button, Chip, Container, EmptyState, Input, SectionHeading, Select } from '../components/ui'
import { animalsOf, sortOptions } from '../content'
import { useCatalog } from '../lib/catalog'
import { categoriesOf } from '../lib/taxonomy'
import { useTitle } from '../lib/title'

/** Rótulo pequeno acima de cada grupo de filtros. */
function FilterLabel({ children }: { children: string }) {
  return <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{children}</p>
}

export function Shop() {
  useTitle('Catálogo')
  const { products, pets, categories } = useCatalog()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const clear = () => navigate({ pathname: '/shop', search: '' }, { replace: true, preventScrollReset: true })
  const category = params.get('category')
  const animal = params.get('animal')
  const sort = params.get('sort') ?? 'featured'
  const q = params.get('q') ?? ''

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  /** Categorias que existem no banco, na ordem cadastrada no painel. */
  const categoryOptions = useMemo(
    () => categoriesOf(products, categories.map((item) => item.name), category),
    [products, categories, category],
  )

  const categoryPhoto = (name: string) => categories.find((item) => item.name === name)?.foto

  /** Quantos itens cada filtro entrega, para o visitante saber antes de clicar. */
  const countAnimal = (name: string) => products.filter((p) => animalsOf(p).includes(name)).length
  const countCategory = (name: string) => products.filter((p) => p.category === name).length

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    const out = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!animal || animalsOf(p).includes(animal)) &&
        (!term ||
          `${p.name} ${p.category} ${p.short} ${p.description} ${p.specs.map((s) => `${s.label} ${s.value}`).join(' ')}`
            .toLowerCase()
            .includes(term)),
    )
    if (sort === 'featured') out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.name.localeCompare(b.name, 'pt-BR'))
    // Itens sem preço no banco vão para o fim, para não parecerem os mais baratos.
    if (sort === 'price-asc')
      out.sort((a, b) => (a.sizes[0].price || Number.POSITIVE_INFINITY) - (b.sizes[0].price || Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name, 'pt-BR'))
    if (sort === 'price-desc') out.sort((a, b) => (b.sizes[0].price || -1) - (a.sizes[0].price || -1) || a.name.localeCompare(b.name, 'pt-BR'))
    if (sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    return out
  }, [animal, category, sort, q, products])

  const filtered = !!(animal || category || q)

  return (
    <Container className="mt-12">
      <SectionHeading as="h1" eyebrow={`${products.length} produtos no catálogo`} title="Catálogo do Aviário" />

      <div className="mt-8 flex flex-col gap-5 rounded-card bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="shop-search" className="sr-only">
              Buscar no catálogo
            </label>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              id="shop-search"
              type="search"
              placeholder="Buscar por ração, gaiola, calopsita…"
              value={q}
              onChange={(e) => set('q', e.target.value || null)}
              className="rounded-pill pl-11"
            />
          </div>
          <div className="sm:w-[240px]">
            <label htmlFor="shop-sort" className="sr-only">
              Ordenar por
            </label>
            <Select id="shop-sort" value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? null : e.target.value)} className="rounded-pill">
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <FilterLabel>Para qual pet</FilterLabel>
          <div role="group" aria-label="Pet" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
            <Chip selected={!animal} onClick={() => set('animal', null)}>
              Todos
            </Chip>
            {pets.map((pet) => (
              <Chip key={pet.name} selected={animal === pet.name} onClick={() => set('animal', animal === pet.name ? null : pet.name)}>
                {pet.foto && <img src={pet.foto} alt="" aria-hidden className="size-6 shrink-0 object-contain" />}
                {pet.name}
                <span className="text-[12.5px] font-normal tabular-nums opacity-60">{countAnimal(pet.name)}</span>
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <FilterLabel>Tipo de produto</FilterLabel>
          <div role="group" aria-label="Categoria" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
            <Chip selected={!category} onClick={() => set('category', null)}>
              Todas
            </Chip>
            {categoryOptions.map((c) => (
              <Chip key={c} selected={category === c} onClick={() => set('category', category === c ? null : c)}>
                {categoryPhoto(c) && <img src={categoryPhoto(c)} alt="" aria-hidden className="size-6 shrink-0 rounded-full object-cover" />}
                {c}
                <span className="text-[12.5px] font-normal tabular-nums opacity-60">{countCategory(c)}</span>
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-[15px] text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? 'produto' : 'produtos'}
          {animal && ` para ${animal.toLowerCase()}`}
          {category && ` em ${category}`}
        </p>
        {filtered && (
          <Button variant="ghost" size="sm" onClick={clear}>
            Limpar filtros
          </Button>
        )}
      </div>

      {list.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-card bg-surface shadow-card">
          <EmptyState
            icon={<SlidersHorizontal aria-hidden />}
            title="Nada encontrado por aqui"
            body={
              animal || category
                ? `Ainda não há produto${animal ? ` para ${animal.toLowerCase()}` : ''}${category ? ` em ${category}` : ''}. Fale com a gente no WhatsApp: pode estar chegando na loja.`
                : 'Tente outro nome. Se o que você procura não estiver no site, fale com a gente no WhatsApp — pode estar na loja.'
            }
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={clear}>Limpar filtros</Button>
                <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e procuro um produto que não achei no catálogo." variant="secondary">
                  Falar no WhatsApp
                </WhatsAppLink>
              </div>
            }
          />
        </div>
      )}

      <div className="mt-16 rounded-card bg-amber-soft p-8 sm:flex sm:items-center sm:justify-between sm:gap-8">
        <div className="max-w-xl">
          <h2 className="text-[24px] font-medium tracking-[-0.02em]">Não sabe qual escolher?</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            Conta pra gente qual bicho você cria e o espaço que tem em casa. A gente indica ração, gaiola e o que mais couber no orçamento.
          </p>
        </div>
        <WhatsAppLink
          message="Olá! Vim pelo site do Aviário Soberano e queria uma indicação de produto."
          size="lg"
          className="mt-5 shrink-0 sm:mt-0"
        >
          Pedir indicação
        </WhatsAppLink>
      </div>
    </Container>
  )
}
