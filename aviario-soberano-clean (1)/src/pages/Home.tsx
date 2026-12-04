import { ArrowRight, ArrowUpRight, CreditCard, MapPin, Store, Truck } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { Photo } from '../components/Art'
import { Nav } from '../components/Nav'
import { PetIcon } from '../components/PetIcon'
import { ProductCard } from '../components/ProductCard'
import { SocialLinks } from '../components/Social'
import { WhatsAppLink } from '../components/WhatsApp'
import { ButtonLink, Container, SectionHeading } from '../components/ui'
import { animalsOf, brand, hero, howToBuy, PHOTOS, promises, store } from '../content'
import { useCatalog } from '../lib/catalog'
import { useTitle } from '../lib/title'

const ease = [0.22, 1, 0.36, 1] as const
const rise = (delay: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } })

export function Home() {
  useTitle()
  return (
    <>
      <Hero />
      <AnimalCorridors />
      <Featured />
      <HowToBuy />
      <StoreSection />
      <Promises />
    </>
  )
}

const brandWords = (() => {
  const [first, ...rest] = brand.name.split(' ')
  return [first, rest.join(' ')] as const
})()

function Hero() {
  return (
    <div className="border-b border-line">
      <Container>
        <Nav />
      </Container>
      <Container className="pb-9 pt-8 text-center sm:pb-12 sm:pt-12 lg:pb-14 lg:pt-16">
        <motion.h1 {...rise(0.05)} className="paw-veil text-balance font-display text-[46px] font-semibold leading-[0.9] tracking-[-0.05em] text-ink min-[400px]:text-[58px] sm:text-[78px] lg:text-[96px] xl:text-[108px]">
          {brandWords[0]}{' '}
          <span className="text-hero-deep">{brandWords[1]}</span>
        </motion.h1>
        <motion.p {...rise(0.1)} className="paw-veil mx-auto mt-5 flex items-center justify-center gap-4 text-[11.5px] font-semibold uppercase tracking-[0.24em] text-ink-2 sm:mt-6 sm:text-[12.5px]">
          <span className="h-px w-8 shrink-0 bg-hero-deep/45 sm:w-14" aria-hidden />
          {hero.eyebrow}
          <span className="h-px w-8 shrink-0 bg-hero-deep/45 sm:w-14" aria-hidden />
        </motion.p>
      </Container>

      <Container className="grid gap-10 pb-12 sm:gap-12 sm:pb-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:pb-24">
        <div className="paw-veil">
          <motion.p {...rise(0.16)} className="max-w-[30ch] text-pretty text-[19px] font-normal leading-snug tracking-[-0.005em] text-ink-2 sm:text-[22px]">
            {hero.title.join(' ')}
          </motion.p>
          <motion.p {...rise(0.24)} className="max-w-[46ch] text-pretty text-[17px] leading-relaxed text-muted">
            {hero.body}
          </motion.p>
          <motion.div {...rise(0.3)} className="mt-7 flex flex-wrap gap-3 sm:mt-8">
            <WhatsAppLink message={hero.message} size="lg">
              Pedir no WhatsApp
            </WhatsAppLink>
            <ButtonLink to="/shop" variant="secondary" size="lg">
              Ver catálogo <ArrowRight aria-hidden />
            </ButtonLink>
          </motion.div>
          <motion.ul {...rise(0.4)} className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-[13.5px] text-muted sm:mt-10 sm:gap-x-7">
            <li className="flex items-center gap-2">
              <Truck className="size-4 text-ink-2" aria-hidden /> Entrega em Paranaguá
            </li>
            <li className="flex items-center gap-2">
              <Store className="size-4 text-ink-2" aria-hidden /> Retirada no mesmo dia
            </li>
            <li className="flex items-center gap-2">
              <CreditCard className="size-4 text-ink-2" aria-hidden /> Pix, dinheiro ou cartão
            </li>
          </motion.ul>
        </div>

        <motion.figure initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease }} className="relative">
          <div className="overflow-hidden rounded-panel border border-line-strong/50 bg-surface-2">
            <div className="aspect-[4/5]">
              <Photo src={PHOTOS.hero} alt="Cachorro, gato e calopsita juntos no Aviário Soberano" position="58% center" eager />
            </div>
          </div>
          <figcaption className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-field bg-surface/95 px-4 py-3 shadow-card backdrop-blur sm:inset-x-6 sm:bottom-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Atendimento</p>
              <p className="mt-1 text-[14px] font-medium">Seg a sex · 9h às 18h</p>
            </div>
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink hover:underline">
              <MapPin className="size-4" aria-hidden /> Vila Garcia
            </a>
          </figcaption>
        </motion.figure>
      </Container>
    </div>
  )
}

function AnimalCorridors() {
  const { products, pets } = useCatalog()
  return (
    <Container className="mt-14 sm:mt-20">
      <div className="paw-veil flex flex-wrap items-end justify-between gap-3 border-b border-line-strong pb-5">
        <h2 className="font-display text-[28px] font-semibold leading-none tracking-[-0.035em] sm:text-[42px]">Escolha pelo seu pet</h2>
        <p className="text-[14px] text-muted">
          {pets.length} {pets.length === 1 ? 'pet' : 'pets'} atendidos: escolha o seu e veja o que combina.
        </p>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
        {pets.map((pet, i) => {
          const animal = pet.name
          const count = products.filter((p) => animalsOf(p).includes(animal)).length
          return (
            <li key={animal} className="bg-page">
              <Link to={`/shop?animal=${encodeURIComponent(animal)}`} className="group relative flex h-full flex-col justify-between p-4 transition-colors duration-200 hover:bg-surface sm:p-6">
                <span className="absolute right-4 top-4 text-[11px] font-semibold tabular-nums text-faint sm:right-6 sm:top-6">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex justify-center pt-2 sm:pt-3">
                  <PetIcon pet={pet} className="h-[74px] w-auto sm:h-[112px]" />
                </span>
                <span className="mt-5 flex flex-wrap items-end justify-between gap-x-2 gap-y-1 sm:mt-6">
                  <span className="font-display text-[22px] font-medium leading-none tracking-[-0.03em] sm:text-[32px]">{animal}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-hero-deep transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-hero-deep sm:size-5" aria-hidden />
                </span>
                <span className="mt-2 text-[13px] text-muted">
                  {count} {count === 1 ? 'item' : 'itens'}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Container>
  )
}

function Featured() {
  const { featured } = useCatalog()
  if (featured.length === 0) return null
  return (
    <Container className="mt-20">
      <SectionHeading
        eyebrow="Os mais pedidos"
        title="O que sai todo dia"
        body="Três itens que saem todos os dias. Quando um sai, outro entra no lugar."
        action={
          <ButtonLink to="/shop" variant="secondary">
            Ver catálogo <ArrowRight aria-hidden />
          </ButtonLink>
        }
      />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </Container>
  )
}

function HowToBuy() {
  return (
    <section className="mt-20 bg-ink py-16 text-white sm:py-20">
      <Container className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Como comprar</p>
          <h2 className="mt-4 max-w-xl text-balance font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[48px]">Três passos, sem cadastro e sem burocracia.</h2>
          <ol className="mt-10 divide-y divide-white/15 border-y border-white/15">
            {howToBuy.map((step) => (
              <li key={step.step} className="grid gap-2 py-6 sm:grid-cols-[64px_1fr] sm:gap-5">
                <span className="font-display text-[30px] font-medium leading-none tabular-nums text-hero-light">0{step.step}</span>
                <div>
                  <p className="font-medium text-white">{step.name}</p>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/65">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col justify-between gap-10 self-stretch rounded-panel border border-white/15 p-5 sm:p-9">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Atendimento direto</p>
            <p className="mt-4 text-pretty text-[23px] font-medium leading-snug">Dúvida de tamanho, ração ou entrega? Quem responde é gente da loja.</p>
          </div>
          <div>
            <WhatsAppLink message={hero.message} size="md" className="w-full sm:w-auto">
              Chamar no WhatsApp
            </WhatsAppLink>
            <dl className="mt-7 space-y-2 text-[14px] text-white/60">
              <div className="flex gap-2">
                <dt>WhatsApp:</dt>
                <dd className="text-white/85">{brand.whatsappLabel}</dd>
              </div>
              <div className="flex gap-2">
                <dt>Horário:</dt>
                <dd className="text-white/85">Seg a sex, 9h–12h e 13h30–18h</dd>
              </div>
              <div className="flex gap-2">
                <dt>Endereço:</dt>
                <dd className="text-white/85">Vila Garcia, Paranaguá</dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  )
}

function StoreSection() {
  return (
    <Container className="mt-20">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
        <div className="overflow-hidden rounded-panel border border-line-strong/50 bg-surface-2">
          <div className="aspect-[4/3] sm:aspect-[16/11]">
            <Photo src={PHOTOS.store} alt="Interior do Aviário Soberano, com prateleiras de rações, gaiolas e comedouros" position="50% 55%" />
          </div>
        </div>
        <div className="paw-veil">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Nossa loja</p>
          <h2 className="mt-3 text-balance font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[44px]">{store.title}</h2>
          <p className="mt-4 text-pretty text-[16px] leading-relaxed text-muted">{store.body}</p>
          <dl className="mt-8 grid gap-3 border-t border-line pt-6 text-[15px]">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-muted">Endereço:</dt>
              <dd>{brand.address}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-muted">Horário:</dt>
              <dd>{brand.hours}</dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-muted">Aberta desde:</dt>
              <dd>{brand.opened}</dd>
            </div>
          </dl>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href={brand.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 text-[14px] font-medium transition-colors hover:border-ink">
              <MapPin className="size-4" aria-hidden /> Ver no mapa
            </a>
            <SocialLinks />
          </div>
        </div>
      </div>
    </Container>
  )
}

function Promises() {
  return (
    <Container className="mt-20">
      <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {promises.map((promise) => (
          <li key={promise.title} className="flex flex-col bg-page p-6">
            <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-0.02em]">{promise.title}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{promise.body}</p>
          </li>
        ))}
      </ul>
    </Container>
  )
}
