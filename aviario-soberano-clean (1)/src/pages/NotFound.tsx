import { Bird } from 'lucide-react'

import { WhatsAppLink } from '../components/WhatsApp'
import { ButtonLink, Card, Container, EmptyState } from '../components/ui'
import { notFound } from '../content'
import { useTitle } from '../lib/title'

export function NotFound() {
  useTitle('Página não encontrada')
  return (
    <Container className="mt-12">
      <Card className="py-10">
        <p className="text-center text-[96px] font-semibold leading-none tracking-[-0.05em] text-faint sm:text-[160px]" aria-hidden>
          404
        </p>
        <EmptyState
          icon={<Bird aria-hidden />}
          title={notFound.title}
          body={notFound.body}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to="/shop">Ver catálogo</ButtonLink>
              <WhatsAppLink message="Olá! Vim pelo site do Aviário Soberano e não encontrei a página que procurava." variant="secondary">
                Falar no WhatsApp
              </WhatsAppLink>
            </div>
          }
        />
      </Card>
    </Container>
  )
}
