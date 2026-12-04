import { ArrowRight } from 'lucide-react'

import { Photo } from '../components/Art'
import { WhatsAppLink } from '../components/WhatsApp'
import { ButtonLink, Card, Container, SectionHeading } from '../components/ui'
import { about, brand, hero, PHOTOS, promises } from '../content'
import { useTitle } from '../lib/title'

export function About() {
  useTitle('Nossa loja')
  return (
    <>
      <Container className="mt-8">
        <section className="wall-calm on-dark relative grid min-h-[540px] overflow-hidden rounded-panel p-8 text-white shadow-hero sm:p-14 lg:grid-cols-2">
          <div className="relative z-10 self-center">
            <p className="text-[14px] font-medium text-white/80">{about.eyebrow}</p>
            <h1 className="mt-3 max-w-xl text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[58px]">{about.title}</h1>
            <p className="mt-6 max-w-lg text-pretty text-[17px] leading-relaxed text-white/90">{about.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/shop" variant="light" size="lg">
                Ver catálogo <ArrowRight aria-hidden />
              </ButtonLink>
              <WhatsAppLink message={hero.message} size="lg">
                Falar no WhatsApp
              </WhatsAppLink>
            </div>
          </div>
          <div className="relative mt-8 h-[360px] overflow-hidden rounded-card lg:mt-0 lg:ml-10 lg:h-auto">
            <Photo src={PHOTOS.about} alt="Prateleiras do Aviário Soberano com rações e gaiolas" position="50% 45%" className="absolute inset-0" />
          </div>
        </section>
      </Container>
      <Container className="mt-4">
        <dl className="grid gap-4 sm:grid-cols-3">
          {about.stats.map((s) => (
            <Card key={s.label} className="flex flex-col p-8">
              <dt className="order-2 text-muted">{s.label}</dt>
              <dd className="text-[44px] font-semibold tracking-[-0.04em] tabular-nums">{s.value}</dd>
            </Card>
          ))}
        </dl>
      </Container>
      <Container className="mt-24">
        <SectionHeading eyebrow="Como a gente trabalha" title="Três regras que não mudam" />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {about.values.map((v, i) => (
            <Card key={v.title} className="p-8">
              <span className="round grid size-10 place-items-center rounded-full bg-surface-2 font-semibold">{i + 1}</span>
              <h3 className="mt-8 text-[22px] font-medium tracking-[-0.02em]">{v.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{v.body}</p>
            </Card>
          ))}
        </div>
      </Container>
      <Container className="mt-24">
        <SectionHeading eyebrow="Na hora de comprar" title="O que você pode contar com a gente" />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <li key={p.title} className="rounded-card border border-line-strong/60 p-6">
              <h3 className="text-[18px] font-medium">{p.title}</h3>
              <p className="mt-2 text-[15px] text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </Container>
      <Container className="mt-16">
        <div className="rounded-card bg-amber-soft p-8 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <h2 className="text-[24px] font-medium tracking-[-0.02em]">Venha conhecer a loja</h2>
            <p className="mt-2 text-[15px] text-ink-2">
              {brand.address}
              <br />
              {brand.hours}
              <br />
              Aberta desde {brand.opened}.
            </p>
          </div>
          <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e queria saber o endereço da loja." className="mt-5 shrink-0 sm:mt-0">
            Chamar no WhatsApp
          </WhatsAppLink>
        </div>
      </Container>
    </>
  )
}
