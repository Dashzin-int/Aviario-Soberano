import { ImagePlus, KeyRound, Lock, LogOut, Package, Pencil, Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'

import { Alert, Badge, Button, ButtonLink, Card, Container, EmptyState, Field, IconButton, Input, SectionHeading, Spinner, Textarea } from '../components/ui'
import { categories } from '../content'
import { entrarComSenha, guardarSenha, limparSenha, senhaSalva, trocarSenha } from '../lib/admin-senha'
import { useCatalog } from '../lib/catalog'
import { priceLabel } from '../lib/money'
import { categoriesOf, petsFor } from '../lib/taxonomy'
import { useTitle } from '../lib/title'
import {
  createProduto,
  deleteProduto,
  fetchAdminData,
  updateProduto,
  type DbProduto,
  type ProdutoInput,
} from '../lib/supabase-catalog'

const message = (err: unknown) => (err instanceof Error && err.message ? err.message : 'Não foi possível falar com o Supabase. Tente de novo.')

const categoryOf = (product: DbProduto) => (product.Categoria ?? '').trim() || 'Sem categoria'

export function Admin() {
  useTitle('Admin')
  const [senha, setSenha] = useState<string | null>(() => senhaSalva())

  if (!senha) {
    return (
      <Login
        onEnter={(value) => {
          guardarSenha(value)
          setSenha(value)
        }}
      />
    )
  }

  return (
    <Panel
      senha={senha}
      onPasswordChange={(value) => {
        guardarSenha(value)
        setSenha(value)
      }}
      onExit={() => {
        limparSenha()
        setSenha(null)
      }}
    />
  )
}

/* ---------- Login ---------- */

function Login({ onEnter }: { onEnter: (senha: string) => void }) {
  const [senha, setSenha] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!senha) {
      setError('Digite a senha do administrador.')
      return
    }
    setBusy(true)
    try {
      await entrarComSenha(senha)
      onEnter(senha)
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Container className="mt-12">
      <div className="mx-auto max-w-[440px]">
        <Card className="p-7 sm:p-10">
          <span className="round grid size-12 place-items-center rounded-full bg-ink text-white">
            <Lock className="size-5" aria-hidden />
          </span>
          <h1 className="mt-6 text-[30px] font-semibold leading-[1.05] tracking-[-0.03em]">Área do administrador</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Entre com a senha para cadastrar, editar e excluir produtos. O catálogo do site vem do banco de dados.
          </p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <Field label="Senha" id="admin-senha">
              {(p) => <Input {...p} type="password" autoComplete="current-password" autoFocus value={senha} onChange={(e) => setSenha(e.target.value)} />}
            </Field>
            {error && <Alert>{error}</Alert>}
            <Button type="submit" size="lg" className="w-full" loading={busy}>
              Entrar no painel
            </Button>
          </form>

          <p className="mt-5 rounded-field bg-surface-2 px-4 py-3 text-[13px] leading-relaxed text-muted">
            A senha é conferida no próprio Supabase e fica salva no banco em hash. Depois de entrar, use “Trocar senha” para definir a sua.
          </p>
        </Card>
        <p className="mt-5 text-center text-[14px]">
          <ButtonLink to="/" variant="ghost" size="sm">
            Voltar para a loja
          </ButtonLink>
        </p>
      </div>
    </Container>
  )
}

/* ---------- Panel ---------- */

function Panel({ senha, onPasswordChange, onExit }: { senha: string; onPasswordChange: (senha: string) => void; onExit: () => void }) {
  const { refresh } = useCatalog()
  const [produtos, setProdutos] = useState<DbProduto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<DbProduto | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [changing, setChanging] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await fetchAdminData()
      setProdutos(data.produtos)
      setError('')
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const reload = async () => {
    await load()
    await refresh()
  }

  const remove = async (product: DbProduto) => {
    setBusy(true)
    setError('')
    try {
      await deleteProduto(senha, product.id_produto)
      setConfirmDelete(null)
      setNotice(`${product.Nome ?? 'Produto'} foi excluído do banco.`)
      await reload()
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  // Sugestões de categoria: as que já existem no banco + a ordem preferida do site.
  const suggestions = useMemo(() => categoriesOf(produtos.map((p) => ({ category: categoryOf(p) })), categories), [produtos])

  return (
    <Container className="mt-10">
      <SectionHeading
        as="h1"
        eyebrow="Área restrita · Supabase"
        title="Painel do catálogo"
        action={
          <div className="flex flex-wrap gap-2">
            <ButtonLink to="/" variant="secondary" size="sm">
              Ver site
            </ButtonLink>
            <Button variant="ghost" size="sm" onClick={onExit}>
              <LogOut aria-hidden /> Sair
            </Button>
          </div>
        }
      />

      {error && (
        <div className="mt-6">
          <Alert>{error}</Alert>
        </div>
      )}
      {notice && (
        <div className="mt-4">
          <Alert tone="success">{notice}</Alert>
        </div>
      )}

      <p className="mt-4 text-[14px] text-ink-2">
        <span className="font-semibold tabular-nums">{produtos.length}</span> {produtos.length === 1 ? 'produto' : 'produtos'} no banco ·{' '}
        <span className="font-semibold tabular-nums">{suggestions.length}</span> {suggestions.length === 1 ? 'categoria em uso' : 'categorias em uso'}
      </p>
      <p className="mt-1 text-[13px] text-muted">Painel protegido por senha · as alterações são gravadas direto no Supabase</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          onClick={() => {
            setEditing('new')
            setNotice('')
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <Plus aria-hidden /> Novo produto
        </Button>
        <Button variant="secondary" size="sm" onClick={() => void reload()}>
          Atualizar do banco
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setChanging((value) => !value)} aria-expanded={changing}>
          <KeyRound aria-hidden /> Trocar senha
        </Button>
      </div>

      {changing && (
        <div className="mt-6">
          <TrocarSenha
            atual={senha}
            onPasswordChange={onPasswordChange}
            onClose={() => setChanging(false)}
            onError={(text) => setError(text)}
            onOk={(text) => {
              setError('')
              setNotice(text)
            }}
          />
        </div>
      )}

      {editing && (
        <div className="mt-6">
          <ProdutoEditor
            key={editing === 'new' ? 'new' : editing.id_produto}
            senha={senha}
            produto={editing === 'new' ? undefined : editing}
            categories={suggestions}
            onCancel={() => setEditing(null)}
            onSaved={async (text) => {
              setEditing(null)
              setNotice(text)
              await reload()
            }}
          />
        </div>
      )}

      {loading ? (
        <div className="mt-8">
          <Spinner label="Lendo o catálogo do Supabase" />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-card bg-surface shadow-card">
          {produtos.length === 0 ? (
            <EmptyState
              icon={<Package aria-hidden />}
              title="Nenhum produto no banco"
              body="Cadastre o primeiro produto para ele aparecer no catálogo e na home. As tabelas do Supabase estão vazias."
              action={
                <Button onClick={() => setEditing('new')}>
                  <Plus aria-hidden /> Novo produto
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {produtos.map((product) => {
                const petNames = petsFor({
                  name: product.Nome,
                  description: product['Descrição'],
                  category: product.Categoria,
                })
                return (
                  <li key={product.id_produto} className="p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-field bg-surface-2 p-2">
                          <Thumb src={product.Imagem} alt={product.Nome ?? ''} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium leading-snug">{product.Nome ?? '(sem nome)'}</p>
                            <Badge tone="neutral">#{product.id_produto}</Badge>
                          </div>
                          <p className="mt-1 text-[13px] text-muted">
                            {categoryOf(product)} · estoque {product.Quantidade ?? 0}
                          </p>
                          {petNames.length > 0 && (
                            <p className="mt-1.5 flex flex-wrap gap-1">
                              {petNames.map((name) => (
                                <Badge key={name} tone="neutral" className="h-6 px-2 text-[12px]">
                                  {name}
                                </Badge>
                              ))}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <p className="mr-auto w-28 text-[15px] font-semibold tabular-nums sm:mr-2">{priceLabel(Number(product.Preco) || 0)}</p>
                        <IconButton
                          label={`Editar ${product.Nome ?? 'produto'}`}
                          tone="plain"
                          size="sm"
                          onClick={() => {
                            setEditing(product)
                            setNotice('')
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                        >
                          <Pencil aria-hidden /> Editar
                        </IconButton>
                        {confirmDelete === product.id_produto ? (
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="danger" loading={busy} onClick={() => void remove(product)}>
                              Excluir
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <IconButton
                            label={`Excluir ${product.Nome ?? 'produto'}`}
                            tone="plain"
                            size="sm"
                            className="text-muted"
                            onClick={() => setConfirmDelete(product.id_produto)}
                          >
                            <Trash2 aria-hidden />
                          </IconButton>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </Container>
  )
}

function Thumb({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [broken, setBroken] = useState(false)
  const url = (src ?? '').trim()
  if (!url || broken) return <Package className={className ?? 'size-6 text-muted'} aria-hidden />
  return <img src={url} alt={alt} loading="lazy" onError={() => setBroken(true)} className={className ?? 'h-full w-full object-contain'} />
}

/* ---------- Product form ---------- */

const numberText = (value: number | null | undefined) => (value == null ? '' : String(value))

interface ProdutoDraft {
  Nome: string
  Categoria: string
  'Descrição': string
  Preco: string
  Quantidade: string
  Imagem: string
}

const blankDraft = (): ProdutoDraft => ({
  Nome: '',
  Categoria: '',
  'Descrição': '',
  Preco: '',
  Quantidade: '0',
  Imagem: '',
})

function ProdutoEditor({
  senha,
  produto,
  categories,
  onCancel,
  onSaved,
}: {
  senha: string
  produto?: DbProduto
  categories: string[]
  onCancel: () => void
  onSaved: (text: string) => void
}) {
  const [draft, setDraft] = useState<ProdutoDraft>(() =>
    produto
      ? {
          Nome: produto.Nome ?? '',
          Categoria: produto.Categoria ?? '',
          'Descrição': produto['Descrição'] ?? '',
          Preco: numberText(produto.Preco),
          Quantidade: numberText(produto.Quantidade ?? 0),
          Imagem: produto.Imagem ?? '',
        }
      : blankDraft(),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState(false)

  const pets = useMemo(() => petsFor({ name: draft.Nome, description: draft['Descrição'], category: draft.Categoria }), [draft.Nome, draft['Descrição'], draft.Categoria])

  function set<K extends keyof ProdutoDraft>(key: K, value: ProdutoDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const next: Record<string, string> = {}
    const price = Number(draft.Preco.replace(',', '.'))
    const quantity = Math.trunc(Number(draft.Quantidade.replace(',', '.')))
    if (draft.Nome.trim().length < 2) next.Nome = 'Informe o nome do produto.'
    if (draft.Categoria.trim().length < 2) next.Categoria = 'Escolha uma categoria ou escreva uma nova.'
    if (!Number.isFinite(price) || price < 0) next.Preco = 'Informe um preço válido (0 ou mais).'
    if (!Number.isFinite(quantity) || quantity < 0) next.Quantidade = 'Informe uma quantidade inteira (0 ou mais).'
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    const input: ProdutoInput = {
      Nome: draft.Nome.trim(),
      'Descrição': draft['Descrição'].trim(),
      Preco: Math.round(price * 100) / 100,
      Imagem: draft.Imagem.trim(),
      Quantidade: quantity,
      Categoria: draft.Categoria.trim(),
    }
    setBusy(true)
    setSaveError('')
    try {
      if (produto) {
        await updateProduto(senha, produto.id_produto, input)
        onSaved(`${input.Nome} foi atualizado no Supabase.`)
      } else {
        const id = await createProduto(senha, input)
        onSaved(`${input.Nome} foi cadastrado no Supabase (id ${id}).`)
      }
    } catch (err) {
      setSaveError(message(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card as="section" className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[24px] font-medium tracking-[-0.02em]">{produto ? 'Editar produto' : 'Novo produto'}</h2>
        <Badge>{produto ? `#${produto.id_produto}` : 'novo'}</Badge>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field label="Nome" error={errors.Nome} id="produto-nome" className="sm:col-span-2">
          {(p) => <Input {...p} value={draft.Nome} invalid={!!errors.Nome} onChange={(e) => set('Nome', e.target.value)} />}
        </Field>
        <Field label="Categoria" error={errors.Categoria} hint="Escolha uma das que já existem ou escreva uma nova" id="produto-categoria">
          {(p) => (
            <>
              <Input {...p} list="categorias-supabase" value={draft.Categoria} invalid={!!errors.Categoria} onChange={(e) => set('Categoria', e.target.value)} placeholder="Ex.: Rações" />
              <datalist id="categorias-supabase">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label="Preço (R$)" error={errors.Preco} hint="Deixe 0 enquanto não definir: o site mostra “Sob consulta”" id="produto-preco">
          {(p) => <Input {...p} type="number" min={0} step="0.01" inputMode="decimal" value={draft.Preco} invalid={!!errors.Preco} onChange={(e) => set('Preco', e.target.value)} />}
        </Field>
        <Field label="Quantidade em estoque" error={errors.Quantidade} id="produto-quantidade">
          {(p) => <Input {...p} type="number" min={0} step={1} inputMode="numeric" value={draft.Quantidade} invalid={!!errors.Quantidade} onChange={(e) => set('Quantidade', e.target.value)} />}
        </Field>
        <Field label="Imagem (URL)" hint="Link público da foto; em branco usa o desenho da categoria" id="produto-imagem">
          {(p) => <Input {...p} type="url" value={draft.Imagem} onChange={(e) => set('Imagem', e.target.value)} placeholder="https://..." />}
        </Field>
        <Field label="Descrição" id="produto-descricao" className="sm:col-span-2">
          {(p) => <Textarea {...p} rows={4} value={draft['Descrição']} onChange={(e) => set('Descrição', e.target.value)} />}
        </Field>

        <div className="sm:col-span-2">
          <p className="text-[14px] font-medium text-ink-2">Foto do produto</p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="grid size-24 place-items-center overflow-hidden rounded-field border border-line bg-surface-2">
              <Thumb src={draft.Imagem} alt={draft.Nome || 'Produto'} />
            </div>
            <p className="text-[13px] leading-relaxed text-muted">
              <ImagePlus className="mr-1 inline size-4 align-[-3px]" aria-hidden />
              Cole o link da imagem hospedada (Supabase Storage, site ou CDN). O site não envia arquivos para o banco.
            </p>
          </div>
        </div>

        <div className="rounded-field bg-surface-2 px-4 py-3 sm:col-span-2">
          <p className="text-[13px] leading-relaxed text-muted">
            Pets deste produto:{' '}
            {pets.length > 0 ? <span className="font-medium text-ink-2">{pets.join(' · ')}</span> : <span className="font-medium text-ink-2">nenhum</span>}
            {' — '}definidos pelas palavras do nome e da descrição (a lista fica em <code>src/lib/taxonomy.ts</code>).
          </p>
        </div>

        {saveError && (
          <div className="sm:col-span-2">
            <Alert>{saveError}</Alert>
          </div>
        )}

        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button type="submit" size="lg" loading={busy}>
            {produto ? 'Salvar alterações' : 'Cadastrar produto'}
          </Button>
          <Button variant="ghost" size="lg" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}

/* ---------- Change password ---------- */

function TrocarSenha({
  atual,
  onPasswordChange,
  onClose,
  onError,
  onOk,
}: {
  atual: string
  onPasswordChange: (senha: string) => void
  onClose: () => void
  onError: (text: string) => void
  onOk: (text: string) => void
}) {
  const [nova, setNova] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (nova.length < 8) {
      setError('A nova senha precisa de pelo menos 8 caracteres.')
      return
    }
    if (nova !== confirmar) {
      setError('A confirmação não confere com a nova senha.')
      return
    }
    setBusy(true)
    try {
      await trocarSenha(atual, nova)
      onPasswordChange(nova)
      onOk('Senha alterada e salva no Supabase.')
      onClose()
    } catch (err) {
      const text = message(err)
      setError(text)
      onError(text)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card as="section" className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[24px] font-medium tracking-[-0.02em]">Trocar senha</h2>
        <Badge>Supabase</Badge>
      </div>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        A senha é salva em hash no banco e passa a valer em todos os aparelhos. A senha atual não aparece em lugar nenhum.
      </p>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Nova senha" hint="Pelo menos 8 caracteres" id="senha-nova">
          {(p) => <Input {...p} type="password" autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} />}
        </Field>
        <Field label="Confirmar nova senha" id="senha-confirmar">
          {(p) => <Input {...p} type="password" autoComplete="new-password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />}
        </Field>
        {error && (
          <div className="sm:col-span-2">
            <Alert>{error}</Alert>
          </div>
        )}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button type="submit" loading={busy}>
            <KeyRound aria-hidden /> Salvar nova senha
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}
