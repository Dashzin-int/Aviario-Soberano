import { Check, Lock, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'

import { brand, footer } from '../content'
import { marcarEntradaAdmin } from '../lib/admin-senha'
import { useCatalog } from '../lib/catalog'
import { cx } from '../lib/cx'
import { useStore } from '../lib/store'
import { waLink } from '../lib/whatsapp'
import { Logo } from './Art'
import { SocialLinks } from './Social'
import { WhatsAppIcon } from './WhatsApp'
import { Container } from './ui'

export function Toaster() {
  const { toasts, dismissToast } = useStore()
  // On phones the stack sits above the floating WhatsApp button.
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cx('pointer-events-auto flex min-h-12 items-center gap-3 rounded-pill py-1.5 pl-5 pr-1.5 text-[14px] text-white shadow-float', t.tone === 'error' ? 'bg-danger' : 'bg-ink')}
            role="status"
          >
            {t.tone === 'success' && <Check className="size-4" aria-hidden />}
            {t.message}
            <button type="button" aria-label="Fechar" onClick={() => dismissToast(t.id)} className="round grid size-10 place-items-center rounded-full hover:bg-white/15">
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function Footer() {
  const { pets } = useCatalog()
  // A coluna "Comprar" nasce dos pets cadastrados no painel.
  const columns = [
    {
      title: 'Comprar',
      links: [
        { label: 'Todos os produtos', to: '/shop' },
        ...pets.map((pet) => ({ label: pet.name, to: `/shop?animal=${encodeURIComponent(pet.name)}` })),
      ],
    },
    ...footer.columns.filter((col) => col.title !== 'Comprar'),
  ]
  return (
    <footer className="mt-24 bg-ink text-white/60">
      <Container>
        <div className="grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr] lg:py-16">
          <div>
            <Logo full />
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/65">{footer.blurb}</p>
            <a
              href={waLink('Olá! Vim pelo site do Aviário Soberano e gostaria de mais informações.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center gap-2 font-medium text-white hover:underline"
            >
              <WhatsAppIcon className="size-5 text-[#4ade80]" />
              {brand.whatsappLabel}
            </a>
            <SocialLinks tone="dark" className="mt-4" />
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">{col.title}</h2>
                <ul className="mt-4">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="inline-flex min-h-9 items-center text-[14.5px] text-white/70 transition-colors hover:text-white hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 py-6 text-[12.5px] text-white/45">
          <p>{footer.legal}</p>
          <div className="flex flex-wrap items-center gap-5">
            <p>
              {brand.hours} · {brand.address}
            </p>
            <a href={`mailto:${brand.email}`} className="inline-flex min-h-9 items-center transition-colors hover:text-white hover:underline">
              {brand.email}
            </a>
            <Link to="/admin" onClick={marcarEntradaAdmin} aria-label="Área do administrador" className="inline-flex min-h-9 items-center gap-1.5 rounded-pill px-2 text-white/45 transition-colors hover:bg-white/10 hover:text-white">
              <Lock className="size-3.5" aria-hidden /> Admin
            </Link>
            <a
              href="https://indigapr-git-main-indiga1.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              title="Índiga"
              className="group inline-flex min-h-10 items-center gap-2.5 rounded-pill pl-1 pr-2 text-white/45 transition-colors hover:text-white/80"
            >
              <span className="text-[10.5px] font-semibold uppercase leading-none tracking-[0.18em]">Feito por</span>
              <span className="inline-flex items-center rounded-md bg-[#110C18] px-3 py-1.5 ring-1 ring-inset ring-white/10 transition-all duration-200 group-hover:ring-white/25">
                <span
                  aria-hidden
                  className="text-[15px] font-extrabold uppercase leading-none tracking-[-0.02em] text-[#8C7EA0] [font-stretch:75%] transition-colors duration-200 group-hover:text-[#E7E1F0]"
                >
                  Índiga
                </span>
              </span>
              <span className="sr-only">Índiga</span>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}
