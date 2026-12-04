import { MotionConfig } from 'motion/react'
import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

import { CartDrawer } from './components/CartDrawer'
import { Footer, Toaster } from './components/Chrome'
import { Nav } from './components/Nav'
import { WhatsAppFloat } from './components/WhatsApp'
import { Container, Spinner } from './components/ui'
import { entradaAdminPedida } from './lib/admin-senha'
import { CatalogProvider } from './lib/catalog'
import { StoreProvider } from './lib/store'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProductPage } from './pages/Product'
import { Shop } from './pages/Shop'

// The admin panel is only opened by the shop, so it loads on demand.
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

/**
 * The admin login must never be the first thing a visitor sees. Only the
 * site's own "Admin" buttons mark the intent; any other entry on /admin
 * (old bookmark, restored tab, shared link) opens the shop instead.
 */
function AdminEntrance() {
  const { pathname } = useLocation()
  if (pathname !== '/admin' || entradaAdminPedida()) return null
  return <Navigate to="/" replace />
}

/** Inner pages: the header sits on the page instead of the orange hero. */
function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <Container className="pt-5 sm:pt-8">
        <Nav />
      </Container>
      <main id="main" className="animate-rise">
        {children}
      </main>
    </>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <CatalogProvider>
          <StoreProvider>
            <ScrollToTop />
            <AdminEntrance />
            <a href="#main" className="sr-only z-[70] rounded-pill bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
              Pular para o conteúdo
            </a>
            <Routes>
              <Route
                index
                element={
                  <main id="main">
                    <Home />
                  </main>
                }
              />
              <Route path="shop" element={<Page><Shop /></Page>} />
              <Route path="product/:slug" element={<Page><ProductPage /></Page>} />
              <Route path="contact" element={<Page><Contact /></Page>} />
              <Route path="about" element={<Page><About /></Page>} />
              <Route
                path="admin"
                element={
                  <Page>
                    <Suspense fallback={<Container className="mt-16"><Spinner label="Carregando painel" /></Container>}>
                      <Admin />
                    </Suspense>
                  </Page>
                }
              />
              <Route path="*" element={<Page><NotFound /></Page>} />
            </Routes>
            <Footer />
            <CartDrawer />
            <WhatsAppFloat />
            <Toaster />
          </StoreProvider>
        </CatalogProvider>
      </MotionConfig>
    </BrowserRouter>
  )
}
