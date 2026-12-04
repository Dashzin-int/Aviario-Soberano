import { ImagePlus, KeyRound, Lock, LogOut, Package, PawPrint, Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'

import { Alert, Badge, Button, ButtonLink, Card, Chip, Container, EmptyState, Field, IconButton, Input, SectionHeading, Spinner, Textarea } from '../components/ui'
import { entrarComSenha, guardarSenha, limparSenha, senhaSalva, trocarSenha } from '../lib/admin-senha'
import { useCatalog } from '../lib/catalog'
import { priceLabel } from '../lib/money'
import { petsFor, type Pet } from '../lib/taxonomy'
import { useTitle } from '../lib/title'
import {
  createProduto,
  deleteProduto,
  excluirCategoria,
  excluirPet,
  fetchAdminData,
  fetchTaxonomyRows,
  salvarCategoria,
  salvarPet,
  uploadFoto,
  updateProduto,
  type DbCategoria,
  type DbPet,
  type DbProduto,
  type ProdutoInput,
} from '../lib/supabase-catalog'

const message = (err: unknown) => (err instanceof Error && err.message ? err.message : 'Não foi possível falar com o Supabase. Tente de novo.')

const categoryOf = (product: DbProduto) => (product.Categoria ?? '').trim() || 'Sem categoria'

/** Ids de pets salvos no produto (a coluna pode não existir em bancos antigos). */
const petIdsOf = (product: DbProduto): number[] => (Array.isArray(product.Pets) ? product.Pets : []).map(Number).filter((id) => Number.isFinite(id))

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
            Entre com a senha para cadastrar produtos, pets e categorias. Tudo o que você salvar aqui aparece no site.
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

type Tab = 'produtos' | 'pets' | 'categorias'

const tabs: { id: Tab; label: string; icon: typeof Package }[] = [
  { id: 'produtos', label: 'Produtos', icon: Package },
  { id: 'pets', label: 'Pets', icon: PawPrint },
  { id: 'categorias', label: 'Categorias', icon: Tags },
]

function Panel({ senha, onPasswordChange, onExit }: { senha: string; onPasswordChange: (senha: string) => void; onExit: () => void }) {
  const { refresh, pets, taxonomyReady } = useCatalog()
  const [tab, setTab] = useState<Tab>('produtos')
  const [produtos, setProdutos] = useState<DbProduto[]>([])
  const [petsRows, setPetsRows] = useState<DbPet[]>([])
  const [categoriasRows, setCategoriasRows] = useState<DbCategoria[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<DbProduto | 'new' | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [onlyMissing, setOnlyMissing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [changing, setChanging] = useState(false)
  const [photoUploadingId, setPhotoUploadingId] = useState<number | null>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [photoTargetId, setPhotoTargetId] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      const [data, tax] = await Promise.all([
        fetchAdminData(),
        fetchTaxonomyRows().catch(() => ({ pets: [] as DbPet[], categorias: [] as DbCategoria[] })),
      ])
      setProdutos(data.produtos)
      setPetsRows(tax.pets)
      setCategoriasRows(tax.categorias)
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

  /** Grava, de uma vez, o pet que o site já deduz pelo nome/descrição. */
  const fixSuggested = async () => {
    setBusy(true)
    setError('')
    let count = 0
    try {
      for (const product of produtos) {
        if (petIdsOf(product).length > 0) continue
        const names = petsFor({ name: product.Nome, description: product['Descrição'], category: product.Categoria }, pets)
        const ids = pets.filter((pet) => pet.id != null && names.includes(pet.name)).map((pet) => pet.id as number)
        if (!ids.length) continue
        await updateProduto(senha, product.id_produto, {
          Nome: product.Nome ?? '',
          'Descrição': product['Descrição'] ?? '',
          Preco: Number(product.Preco) || 0,
          Imagem: product.Imagem ?? '',
          Quantidade: Math.max(0, Math.trunc(Number(product.Quantidade) || 0)),
          Categoria: categoryOf(product),
          Pets: ids,
        })
        count += 1
      }
      setNotice(
        count === 0
          ? 'Nenhum produto sem pet tinha sugestão para fixar.'
          : `${count} ${count === 1 ? 'produto recebeu' : 'produtos receberam'} o pet sugerido pelo nome e pela descrição.`,
      )
      await reload()
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  /** Troca a foto de um produto já existente sem abrir o editor. */
  const changeProductPhoto = async (product: DbProduto, file: File) => {
    setPhotoUploadingId(product.id_produto)
    setError('')
    try {
      const url = await uploadFoto(senha, file)
      await updateProduto(senha, product.id_produto, {
        Nome: product.Nome ?? '',
        'Descrição': product['Descrição'] ?? '',
        Preco: Number(product.Preco) || 0,
        Imagem: url,
        Quantidade: Math.max(0, Math.trunc(Number(product.Quantidade) || 0)),
        Categoria: categoryOf(product),
        Pets: petIdsOf(product),
      })
      setNotice(`${product.Nome ?? 'Produto'}: foto atualizada no Supabase.`)
      await reload()
    } catch (err) {
      setError(message(err))
    } finally {
      setPhotoUploadingId(null)
    }
  }

  const missing = produtos.filter((product) => petIdsOf(product).length === 0).length
  const list = onlyMissing ? produtos.filter((product) => petIdsOf(product).length === 0) : produtos

  return (
    <Container className="mt-10 pb-16">
      <SectionHeading
        as="h1"
        eyebrow="Área restrita"
        title="Painel da loja"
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

      <p className="mt-4 text-[15px] text-ink-2">
        <span className="font-semibold tabular-nums">{produtos.length}</span> {produtos.length === 1 ? 'produto' : 'produtos'} ·{' '}
        <span className="font-semibold tabular-nums">{pets.length}</span> {pets.length === 1 ? 'pet' : 'pets'} ·{' '}
        <span className="font-semibold tabular-nums">{categoriasRows.length}</span> {categoriasRows.length === 1 ? 'categoria' : 'categorias'} no banco
      </p>
      <p className="mt-1 text-[13px] text-muted">O que você salva aqui aparece no site em poucos segundos, em todos os aparelhos.</p>

      <div role="tablist" aria-label="Seções do painel" className="mt-6 flex flex-wrap gap-1 rounded-pill border border-line-strong bg-surface p-1 sm:inline-flex">
        {tabs.map((item) => {
          const Icon = item.icon
          const selected = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setTab(item.id)
                setEditing(null)
                setNotice('')
              }}
              className={`inline-flex h-10 items-center gap-2 rounded-pill px-4 text-[14px] font-medium transition-colors ${selected ? 'bg-ink text-white' : 'text-ink hover:bg-ink/5'}`}
            >
              <Icon className="size-4" aria-hidden /> {item.label}
            </button>
          )
        })}
      </div>

      {!taxonomyReady && (
        <div className="mt-6">
          <Alert>
            Os pets e as categorias ainda não têm tabela no banco. Rode o arquivo <code>supabase/pets-e-categorias.sql</code> no SQL Editor do Supabase
            para poder cadastrá-los aqui.
          </Alert>
        </div>
      )}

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

      {tab === 'produtos' && (
        <>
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
              Atualizar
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
                pets={pets}
                categories={categoriasRows.map((row) => row.nome)}
                onCancel={() => setEditing(null)}
                onSaved={async (text) => {
                  setEditing(null)
                  setNotice(text)
                  await reload()
                }}
              />
            </div>
          )}

          {produtos.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyMissing(false)}
                aria-pressed={!onlyMissing}
                className={`inline-flex h-9 items-center rounded-pill border px-3.5 text-[13px] font-medium ${!onlyMissing ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink'}`}
              >
                Todos ({produtos.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyMissing(true)}
                aria-pressed={onlyMissing}
                className={`inline-flex h-9 items-center rounded-pill border px-3.5 text-[13px] font-medium ${onlyMissing ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink'}`}
              >
                Sem pet definido ({missing})
              </button>
              {missing > 0 && (
                <Button size="sm" variant="secondary" onClick={() => void fixSuggested()} loading={busy} className="ml-auto">
                  Fixar pet sugerido em todos
                </Button>
              )}
            </div>
          )}

          {loading ? (
            <div className="mt-8">
              <Spinner label="Lendo o catálogo do Supabase" />
            </div>
          ) : (
            <div className="mt-4 overflow-hidden rounded-card bg-surface shadow-card">
              {produtos.length === 0 ? (
                <EmptyState
                  icon={<Package aria-hidden />}
                  title="Nenhum produto no banco"
                  body="Cadastre o primeiro produto para ele aparecer no catálogo e na home."
                  action={
                    <Button onClick={() => setEditing('new')}>
                      <Plus aria-hidden /> Novo produto
                    </Button>
                  }
                />
              ) : list.length === 0 ? (
                <EmptyState
                  icon={<PawPrint aria-hidden />}
                  title="Todos os produtos já têm pet"
                  body="Nada para revisar aqui. Escolha “Todos” para ver a lista completa."
                  action={<Button onClick={() => setOnlyMissing(false)}>Ver todos</Button>}
                />
              ) : (
                <ul className="divide-y divide-line">
                  {list.map((product) => {
                    const ids = petIdsOf(product)
                    const names = ids.map((id) => pets.find((pet) => pet.id === id)?.name).filter((name): name is string => !!name)
                    const suggested = names.length
                      ? []
                      : petsFor({ name: product.Nome, description: product['Descrição'], category: product.Categoria }, pets)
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
                              {names.length > 0 ? (
                                <p className="mt-1.5 flex flex-wrap gap-1">
                                  {names.map((name) => (
                                    <Badge key={name} tone="neutral" className="h-6 px-2 text-[12px]">
                                      {name}
                                    </Badge>
                                  ))}
                                </p>
                              ) : suggested.length > 0 ? (
                                <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[12.5px] text-muted">
                                  <span>Sugestão pelo nome:</span>
                                  {suggested.map((name) => (
                                    <Badge key={name} tone="amber" className="h-6 px-2 text-[12px]">
                                      {name}
                                    </Badge>
                                  ))}
                                  <span>· edite para fixar</span>
                                </p>
                              ) : (
                                <p className="mt-1 text-[12.5px] text-muted">Sem pet definido · nada no nome ou na descrição bateu com um pet</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <p className="mr-auto w-28 text-[15px] font-semibold tabular-nums sm:mr-2">{priceLabel(Number(product.Preco) || 0)}</p>
                            <button
                              type="button"
                              disabled={photoUploadingId !== null}
                              onClick={() => {
                                setPhotoTargetId(product.id_produto)
                                photoInputRef.current?.click()
                              }}
                              className={`inline-flex h-9 items-center gap-1.5 rounded-pill border border-line-strong bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60`}
                            >
                              <ImagePlus className="size-4" aria-hidden />
                              {photoUploadingId === product.id_produto ? 'Enviando…' : 'Foto'}
                            </button>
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
        </>
      )}

      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file || photoTargetId == null) return
          const product = produtos.find((item) => item.id_produto === photoTargetId)
          if (product) await changeProductPhoto(product, file)
          setPhotoTargetId(null)
        }}
      />

      {tab === 'pets' && (
        <TaxonomyManager
          kind="pet"
          senha={senha}
          ready={taxonomyReady}
          rows={petsRows.map((row) => ({ id: row.id, nome: row.nome, foto: row.foto, palavras: row.palavras, ordem: row.ordem }))}
          onChanged={async (text) => {
            setNotice(text)
            await reload()
          }}
          onError={(text) => setError(text)}
        />
      )}

      {tab === 'categorias' && (
        <TaxonomyManager
          kind="categoria"
          senha={senha}
          ready={taxonomyReady}
          rows={categoriasRows.map((row) => ({ id: row.id, nome: row.nome, foto: row.foto, palavras: null, ordem: row.ordem }))}
          onChanged={async (text) => {
            setNotice(text)
            await reload()
          }}
          onError={(text) => setError(text)}
        />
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

/* ---------- Pets and categories ---------- */

interface TaxRow {
  id: number
  nome: string
  foto: string | null
  palavras: string | null
  ordem: number | null
}

interface TaxDraft {
  id?: number
  nome: string
  foto: string
  palavras: string
  ordem: string
}

const blankDraft = (): TaxDraft => ({ nome: '', foto: '', palavras: '', ordem: '100' })

function TaxonomyManager({
  kind,
  senha,
  ready,
  rows,
  onChanged,
  onError,
}: {
  kind: 'pet' | 'categoria'
  senha: string
  ready: boolean
  rows: TaxRow[]
  onChanged: (text: string) => Promise<void>
  onError: (text: string) => void
}) {
  const isPet = kind === 'pet'
  const label = isPet ? 'pet' : 'categoria'
  const Label = isPet ? 'Pet' : 'Categoria'
  const [draft, setDraft] = useState<TaxDraft | null>(null)
  const [confirmar, setConfirmar] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!draft) return
    setError('')
    const nome = draft.nome.trim()
    if (nome.length < 2) {
      setError(`Informe o nome ${isPet ? 'do pet' : 'da categoria'}.`)
      return
    }
    const ordem = Number(draft.ordem.replace(',', '.'))
    setBusy(true)
    try {
      if (isPet) {
        await salvarPet(senha, { id: draft.id, nome, foto: draft.foto.trim(), palavras: draft.palavras.trim(), ordem: Number.isFinite(ordem) ? ordem : 100 })
      } else {
        await salvarCategoria(senha, { id: draft.id, nome, foto: draft.foto.trim(), ordem: Number.isFinite(ordem) ? ordem : 100 })
      }
      setDraft(null)
      await onChanged(`${nome} foi ${draft.id ? 'atualizado' : 'cadastrado'} no Supabase.`)
    } catch (err) {
      const text = message(err)
      setError(text)
      onError(text)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (row: TaxRow) => {
    setBusy(true)
    setError('')
    try {
      if (isPet) await excluirPet(senha, row.id)
      else await excluirCategoria(senha, row.id)
      setConfirmar(null)
      await onChanged(
        isPet
          ? `${row.nome} foi excluído. Os produtos que o usavam ficaram sem pet.`
          : `${row.nome} foi excluída. Os produtos dessa categoria continuam com o nome salvo, mas ela não aparece mais nos filtros.`,
      )
    } catch (err) {
      const text = message(err)
      setError(text)
      onError(text)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h2 className="text-[22px] font-medium tracking-[-0.02em]">{isPet ? 'Pets atendidos' : 'Categorias do catálogo'}</h2>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">
            {isPet
              ? 'Cada pet aqui vira um filtro no catálogo, um cartão na página inicial e um link no rodapé. A foto aparece nesses lugares; sem foto, o site mostra as iniciais do nome.'
              : 'Categorias são os tipos de produto (rações, sementes, utensílios…). Elas aparecem nos filtros do catálogo, na ordem que você definir aqui.'}
          </p>
        </div>
        <Button onClick={() => setDraft(blankDraft())} disabled={!ready}>
          <Plus aria-hidden /> {isPet ? 'Novo pet' : 'Nova categoria'}
        </Button>
      </div>

      {draft && (
        <Card as="section" className="mt-5 p-6 sm:p-8">
          <h3 className="text-[20px] font-medium tracking-[-0.02em]">{draft.id ? `Editar ${label}` : `Novo ${label}`}</h3>
          <form onSubmit={save} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Nome" id={`${label}-nome`}>
              {(p) => <Input {...p} value={draft.nome} onChange={(e) => setDraft({ ...draft, nome: e.target.value })} placeholder={isPet ? 'Ex.: Coelhos' : 'Ex.: Brinquedos'} />}
            </Field>
            <div className="sm:col-span-2">
              <p className="mb-2 text-[14px] font-medium text-ink-2">Foto do {label}</p>
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ImagePlus className="size-4" aria-hidden />
                {uploading ? 'Enviando foto…' : 'Escolher foto do dispositivo'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                disabled={uploading}
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (!file) return
                  setError('')
                  setUploading(true)
                  try {
                    const url = await uploadFoto(senha, file)
                    setDraft((current) => (current ? { ...current, foto: url } : current))
                  } catch (err) {
                    const text = message(err)
                    setError(text)
                    onError(text)
                  } finally {
                    setUploading(false)
                  }
                }}
              />
              <p className="mt-2 text-[12.5px] text-muted">Ou cole um link público no campo abaixo, se preferir.</p>
            </div>
            {uploading && <p className="text-[13px] text-muted sm:col-span-2">Enviando a foto…</p>}
            <Field label="Foto (URL)" hint="Opcional: cole um link público em vez de enviar um arquivo." id={`${label}-foto`}>
              {(p) => <Input {...p} type="url" value={draft.foto} onChange={(e) => setDraft({ ...draft, foto: e.target.value })} placeholder="https://..." />}
            </Field>
            <Field label="Ordem" hint="Número menor aparece primeiro no site." id={`${label}-ordem`}>
              {(p) => <Input {...p} type="number" step={1} inputMode="numeric" value={draft.ordem} onChange={(e) => setDraft({ ...draft, ordem: e.target.value })} />}
            </Field>
            {isPet && (
              <Field
                label="Palavras-chave"
                hint="Separadas por vírgula. O site usa essas palavras no nome e na descrição do produto para sugerir o pet."
                id="pet-palavras"
                className="sm:col-span-2"
              >
                {(p) => (
                  <Textarea {...p} rows={3} value={draft.palavras} onChange={(e) => setDraft({ ...draft, palavras: e.target.value })} placeholder="coelho, coelhos, cobaia" />
                )}
              </Field>
            )}
            {draft.foto && (
              <div className="grid size-24 place-items-center overflow-hidden rounded-field border border-line bg-surface-2 sm:col-span-2">
                <Thumb src={draft.foto} alt={draft.nome || Label} />
              </div>
            )}
            {error && (
              <div className="sm:col-span-2">
                <Alert>{error}</Alert>
              </div>
            )}
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button type="submit" loading={busy}>
                Salvar {label}
              </Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="mt-5 overflow-hidden rounded-card bg-surface shadow-card">
        {rows.length === 0 ? (
          <EmptyState
            icon={isPet ? <PawPrint aria-hidden /> : <Tags aria-hidden />}
            title={isPet ? 'Nenhum pet cadastrado' : 'Nenhuma categoria cadastrada'}
            body={isPet ? 'Cadastre o primeiro pet para ele aparecer nos filtros do catálogo.' : 'Cadastre a primeira categoria para ela aparecer nos filtros do catálogo.'}
            action={<Button onClick={() => setDraft(blankDraft())} disabled={!ready}>{isPet ? 'Novo pet' : 'Nova categoria'}</Button>}
          />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((row) => (
              <li key={row.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-field bg-surface-2 p-2">
                    <Thumb src={row.foto} alt={row.nome} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium leading-snug">{row.nome}</p>
                      <Badge tone="neutral">ordem {row.ordem ?? 100}</Badge>
                    </div>
                    {isPet && (
                      <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{row.palavras?.trim() ? row.palavras : 'Sem palavras-chave: o pet não é sugerido automaticamente.'}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <IconButton
                    label={`Editar ${row.nome}`}
                    tone="plain"
                    size="sm"
                    onClick={() => {
                      setDraft({ id: row.id, nome: row.nome, foto: row.foto ?? '', palavras: row.palavras ?? '', ordem: String(row.ordem ?? 100) })
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <Pencil aria-hidden /> Editar
                  </IconButton>
                  {confirmar === row.id ? (
                    <div className="flex items-center gap-1">
                      <Button size="sm" variant="danger" loading={busy} onClick={() => void remove(row)}>
                        Excluir
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmar(null)}>
                        Cancelar
                      </Button>
                    </div>
                  ) : (
                    <IconButton label={`Excluir ${row.nome}`} tone="plain" size="sm" className="text-muted" onClick={() => setConfirmar(row.id)}>
                      <Trash2 aria-hidden />
                    </IconButton>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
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
  Pets: number[]
}

const emptyDraft = (): ProdutoDraft => ({
  Nome: '',
  Categoria: '',
  'Descrição': '',
  Preco: '',
  Quantidade: '0',
  Imagem: '',
  Pets: [],
})

function ProdutoEditor({
  senha,
  produto,
  pets,
  categories,
  onCancel,
  onSaved,
}: {
  senha: string
  produto?: DbProduto
  pets: Pet[]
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
          Pets: petIdsOf(produto),
        }
      : emptyDraft(),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const petsWithId = useMemo(() => pets.filter((pet): pet is Pet & { id: number } => pet.id != null), [pets])

  /** Sugestão pelas palavras do nome/descrição, quando nenhum pet foi marcado. */
  const suggestion = useMemo(
    () => petsFor({ name: draft.Nome, description: draft['Descrição'], category: draft.Categoria }, pets),
    [draft.Nome, draft['Descrição'], draft.Categoria, pets],
  )
  const suggestionIds = useMemo(
    () => petsWithId.filter((pet) => suggestion.includes(pet.name)).map((pet) => pet.id),
    [petsWithId, suggestion],
  )

  function set<K extends keyof ProdutoDraft>(key: K, value: ProdutoDraft[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }))
  }

  const togglePet = (id: number) =>
    setDraft((d) => ({ ...d, Pets: d.Pets.includes(id) ? d.Pets.filter((value) => value !== id) : [...d.Pets, id] }))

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
      Pets: draft.Pets,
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
        <div className="sm:col-span-2">
          <p className="mb-2 text-[14px] font-medium text-ink-2">Foto do produto</p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ImagePlus className="size-4" aria-hidden />
              {uploading ? 'Enviando foto…' : 'Escolher foto do dispositivo'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              disabled={uploading}
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                setSaveError('')
                setUploading(true)
                try {
                  const url = await uploadFoto(senha, file)
                  set('Imagem', url)
                } catch (err) {
                  const text = message(err)
                  setSaveError(text)
                } finally {
                  setUploading(false)
                }
              }}
            />
            {draft.Imagem.trim() && (
              <span className="text-[13px] text-muted">Foto selecionada. Você pode trocar clicando no botão novamente.</span>
            )}
          </div>
          <p className="mt-2 text-[12.5px] text-muted">Ou cole um link público no campo abaixo, se preferir.</p>
        </div>
        {uploading && <p className="text-[13px] text-muted sm:col-span-2">Enviando a foto…</p>}
        <Field label="Link da foto" hint="Opcional: cole um link público em vez de enviar um arquivo." id="produto-imagem">
          {(p) => <Input {...p} type="url" value={draft.Imagem} onChange={(e) => set('Imagem', e.target.value)} placeholder="https://..." />}
        </Field>
        <Field label="Descrição" hint="Aparece na página do produto e ajuda o site a sugerir o pet." id="produto-descricao" className="sm:col-span-2">
          {(p) => <Textarea {...p} rows={4} value={draft['Descrição']} onChange={(e) => set('Descrição', e.target.value)} />}
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="text-[14px] font-medium text-ink-2">Pets deste produto</legend>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            Marque todos os pets que podem usar este produto (pode ser mais de um). É isso que coloca o item nos filtros de cada pet.
          </p>
          {petsWithId.length === 0 ? (
            <p className="mt-3 rounded-field bg-surface-2 px-4 py-3 text-[13px] text-muted">
              Nenhum pet salvo no banco ainda. Vá em <strong className="font-medium text-ink-2">Pets</strong> e cadastre o primeiro.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {petsWithId.map((pet) => (
                <Chip key={pet.id} selected={draft.Pets.includes(pet.id)} onClick={() => togglePet(pet.id)}>
                  {pet.foto && <img src={pet.foto} alt="" aria-hidden className="size-5 shrink-0 object-contain" />}
                  {pet.name}
                </Chip>
              ))}
            </div>
          )}
          {draft.Pets.length === 0 && suggestionIds.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-muted">
              <span>Sem pet marcado. A sugestão pelo nome e descrição é: {suggestion.join(', ')}.</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => set('Pets', suggestionIds)}>
                Usar sugestão
              </Button>
            </div>
          )}
          {draft.Pets.length === 0 && suggestionIds.length === 0 && (
            <p className="mt-3 text-[13px] text-muted">Sem pet marcado, o produto aparece só em “Todos” no catálogo.</p>
          )}
        </fieldset>

        {draft.Imagem.trim() && (
          <div className="flex items-center gap-3 sm:col-span-2">
            <div className="grid size-20 place-items-center overflow-hidden rounded-field border border-line bg-surface-2">
              <Thumb src={draft.Imagem} alt={draft.Nome || 'Produto'} />
            </div>
            <p className="text-[13px] leading-relaxed text-muted">
              <ImagePlus className="mr-1 inline size-4 align-[-3px]" aria-hidden /> Prévia da foto do produto.
            </p>
          </div>
        )}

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
