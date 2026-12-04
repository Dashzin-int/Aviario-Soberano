import { CheckCircle2, MapPin } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { Photo } from '../components/Art'
import { SocialLinks } from '../components/Social'
import { WhatsAppLink } from '../components/WhatsApp'
import { Accordion, Alert, Button, Card, Container, Field, Input, SectionHeading, Select, Textarea } from '../components/ui'
import { brand, contact, hero, PHOTOS } from '../content'
import { fieldErrors, postJson, type FieldErrors } from '../lib/api'
import { useTitle } from '../lib/title'

const empty = { name: '', email: '', topic: '', order: '', message: '' }

export function Contact() {
  useTitle('Contato')
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ticket, setTicket] = useState<string | null>(null)
  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }))
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await postJson<{ ticket: string }>('/api/contact', form)
      setTicket(res.ticket)
      setForm(empty)
    } catch (err) {
      const f = fieldErrors(err)
      setErrors(f)
      setError((err as Error).message)
      const first = Object.keys(f)[0]
      if (first) document.getElementById(`contact-${first}`)?.focus()
    } finally {
      setLoading(false)
    }
  }
  return (
    <Container className="mt-12">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <div className="wall-calm on-dark rounded-panel p-8 text-white shadow-card sm:p-12">
            <p className="text-[14px] font-medium text-white/80">Contato</p>
            <h1 className="mt-3 text-balance text-[40px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[52px]">{contact.title}</h1>
            <p className="mt-4 max-w-md text-pretty text-[17px] leading-relaxed text-white/90">{contact.body}</p>
            <WhatsAppLink message={hero.message} size="lg" className="mt-8">
              Abrir o WhatsApp
            </WhatsAppLink>
          </div>
          <Card className="overflow-hidden">
            <div className="relative h-56">
              <Photo src={PHOTOS.store} alt="Interior do Aviário Soberano, com prateleiras de rações e gaiolas" position="50% 55%" className="absolute inset-0" />
            </div>
            <div className="p-8">
              <dl className="space-y-4">
                {contact.details.map((d) => (
                  <div key={d.label} className="flex justify-between gap-4 border-b border-line pb-4 last:border-0 last:pb-0">
                    <dt className="shrink-0 text-muted">{d.label}</dt>
                    <dd className="text-right font-medium">{d.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <SocialLinks />
                <a
                  href={brand.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-[14px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                >
                  <MapPin className="size-4" aria-hidden /> Ver no mapa
                </a>
              </div>
            </div>
          </Card>
        </div>
        <Card className="p-6 sm:p-10">
          {ticket ? (
            <div role="status" className="flex h-full flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="size-14 text-success" strokeWidth={1.5} aria-hidden />
              <h2 className="mt-5 text-[30px] font-medium tracking-[-0.03em]">Mensagem enviada</h2>
              <p className="mt-2 max-w-sm text-muted">
                Seu protocolo é <strong className="text-ink">{ticket}</strong>. Respondemos no horário da loja, em até um dia útil.
              </p>
              <Button variant="secondary" className="mt-8" onClick={() => setTicket(null)}>
                Enviar outra mensagem
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
              <h2 className="text-[24px] font-medium tracking-[-0.02em] sm:col-span-2">Deixe sua mensagem</h2>
              <Field label="Nome" error={errors.name} id="contact-name">
                {(p) => <Input {...p} autoComplete="name" value={form.name} invalid={!!errors.name} onChange={(e) => set('name', e.target.value)} />}
              </Field>
              <Field label="E-mail" error={errors.email} id="contact-email">
                {(p) => <Input {...p} type="email" autoComplete="email" value={form.email} invalid={!!errors.email} onChange={(e) => set('email', e.target.value)} />}
              </Field>
              <Field label="Assunto" error={errors.topic} id="contact-topic">
                {(p) => (
                  <Select {...p} value={form.topic} invalid={!!errors.topic} onChange={(e) => set('topic', e.target.value)}>
                    <option value="">Escolha um assunto</option>
                    {contact.topics.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Número do pedido" hint="Opcional, como AS-4F2K9A" id="contact-order">
                {(p) => <Input {...p} value={form.order} onChange={(e) => set('order', e.target.value)} />}
              </Field>
              <Field label="Mensagem" error={errors.message} id="contact-message" className="sm:col-span-2">
                {(p) => <Textarea {...p} rows={6} value={form.message} invalid={!!errors.message} onChange={(e) => set('message', e.target.value)} />}
              </Field>
              {error && (
                <div className="sm:col-span-2">
                  <Alert>{error}</Alert>
                </div>
              )}
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" loading={loading}>
                  Enviar mensagem
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
      <div className="mt-24 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <SectionHeading eyebrow="Antes de escrever" title="Perguntas que a gente mais recebe" />
        <Accordion items={contact.faq} />
      </div>
    </Container>
  )
}
