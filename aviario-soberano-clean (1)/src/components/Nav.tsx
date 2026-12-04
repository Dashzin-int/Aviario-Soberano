import { Menu, Search, ShoppingCart } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router'

import { nav } from '../content'
import { marcarEntradaAdmin } from '../lib/admin-senha'
import { cx } from '../lib/cx'
import { useStore } from '../lib/store'
import { Logo } from './Art'
import { Drawer } from './Drawer'
import { CountBadge, IconButton, iconButtonClass } from './ui'
import { WhatsAppLink } from './WhatsApp'

/** Site header, shared by the home and the inner pages. */
export function Nav() {
  const { count, setCartOpen } = useStore()
  const [menu, setMenu] = useState(false)
  return (
    <header className="relative z-20 flex items-center gap-2 py-3 sm:gap-5 sm:py-4 lg:gap-9">
      <Logo withName />
      <nav aria-label="Principal" className="hidden md:block">
        <ul className="flex items-center gap-7">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cx(
                    'inline-flex h-10 items-center text-[12.5px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200',
                    isActive ? 'text-ink' : 'text-muted hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
        {/* Visibility goes on a wrapper: the button's own display class beats `hidden`. */}
        <div className="hidden sm:flex">
          <Link to="/shop" aria-label="Buscar no catálogo" title="Buscar" className={iconButtonClass('plain', 'lg')}>
            <Search aria-hidden />
          </Link>
        </div>
        <IconButton label={`Sacola, ${count} ${count === 1 ? 'item' : 'itens'}`} tone="plain" size="lg" className="relative" onClick={() => setCartOpen(true)}>
          <ShoppingCart aria-hidden />
          {count > 0 && <CountBadge count={count} className="absolute -right-1 -top-1" />}
        </IconButton>
        <div className="ml-2 hidden lg:flex">
          <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e gostaria de um orçamento." size="sm">
            Pedir no WhatsApp
          </WhatsAppLink>
        </div>
        <div className="md:hidden">
          <IconButton label="Abrir menu" tone="plain" size="lg" onClick={() => setMenu(true)}>
            <Menu aria-hidden />
          </IconButton>
        </div>
      </div>
      <Drawer open={menu} onClose={() => setMenu(false)} title="Menu">
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {[...nav, { label: 'Admin', to: '/admin' }].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => {
                    if (item.to === '/admin') marcarEntradaAdmin()
                    setMenu(false)
                  }}
                  className={({ isActive }) => cx('flex h-14 items-center rounded-field px-4 text-[20px] font-medium tracking-[-0.02em]', isActive ? 'bg-white shadow-card' : 'hover:bg-white/60')}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e gostaria de um orçamento." size="lg" className="mt-6 w-full">
          Pedir no WhatsApp
        </WhatsAppLink>
      </Drawer>
    </header>
  )
}
