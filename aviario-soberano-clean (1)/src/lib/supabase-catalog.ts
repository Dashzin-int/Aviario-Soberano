import { defaultArt, type Category, type Product } from '../content'
import { defaultCategories, defaultPets, petsFor, splitWords, type Pet } from './taxonomy'
import { rpcError, supabase } from './supabase'

// All Supabase reads and writes live here. The rest of the site keeps working
// with the same Product objects it always used, built from the tables:
//   Produtos              -> id_produto, Nome, Descrição, Preco, Imagem, Quantidade, Categoria, Pets
//   variacoes_de_produtos -> id, id_produto, Peso, Preco, Quantidade
//   Pets                  -> id, nome, foto, palavras, ordem
//   Categorias            -> id, nome, foto, ordem
// A categoria é exatamente a que está salva em Produtos.Categoria e os pets do
// produto são os ids salvos em Produtos.Pets (escolhidos no painel). Quando a
// lista está vazia, o vínculo é deduzido pelas palavras do pet.
// The column names (including the accents and capitals) are used exactly as
// they exist in the database.

export interface DbProduto {
  id_produto: number
  Nome: string | null
  'Descrição': string | null
  Preco: number | null
  Imagem: string | null
  Quantidade: number | null
  Categoria: string | null
  Pets: number[] | null
}

export interface DbVariacao {
  id: number
  id_produto: number | null
  Peso: number | null
  Preco: number | null
  Quantidade: number | null
}

export interface DbPet {
  id: number
  nome: string
  foto: string | null
  palavras: string | null
  ordem: number | null
}

export interface DbCategoria {
  id: number
  nome: string
  foto: string | null
  ordem: number | null
}

export interface ProdutoInput {
  Nome: string
  'Descrição': string
  Preco: number
  Imagem: string
  Quantidade: number
  Categoria: string
  /** Ids dos pets escolhidos no painel. */
  Pets: number[]
}

export interface VariacaoInput {
  id_produto: number
  Peso: number | null
  Preco: number
  Quantidade: number
}

export interface PetInput {
  id?: number
  nome: string
  foto: string
  palavras: string
  ordem: number
}

export interface CategoriaInput {
  id?: number
  nome: string
  foto: string
  ordem: number
}

interface DbError {
  message: string
  code?: string
}

/** Turns a failed read into something a shopkeeper can act on. */
function fail(error: DbError | null): void {
  if (!error) return
  if (error.code === '42501' || /row-level security|permission denied/i.test(error.message)) {
    throw new Error('O banco recusou a leitura: confira as políticas de leitura das tabelas no Supabase.')
  }
  throw new Error(error.message)
}

const number = (value: unknown): number | null => {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60) || 'produto'

const weight = (value: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value)

const shortOf = (description: string) => {
  const clean = description.replace(/\s+/g, ' ').trim()
  if (clean.length <= 150) return clean
  return `${clean.slice(0, 150).replace(/\s+\S*$/, '')}…`
}

/** A categoria é exatamente a que está no banco, sem adivinhar nem descartar. */
const categoryOf = (raw: string | null): Category => (raw ?? '').trim() || 'Sem categoria'

/** Nomes dos pets escolhidos em Produtos."Pets", na ordem do cadastro. */
const linkedPets = (row: DbProduto, pets: Pet[]): string[] => {
  const ids = (row.Pets ?? []).map((id) => Number(id)).filter((id) => Number.isFinite(id))
  if (!ids.length || !pets.length) return []
  return ids.map((id) => pets.find((pet) => pet.id === id)?.name).filter((name): name is string => !!name)
}

/** Builds the storefront catalogue from the tables, keeping their relation. */
export function buildProducts(rows: DbProduto[], variations: DbVariacao[], pets: Pet[] = defaultPets): Product[] {
  const used = new Set<string>()
  const byProduct = new Map<number, DbVariacao[]>()
  for (const variation of variations) {
    if (variation.id_produto == null) continue
    const list = byProduct.get(variation.id_produto) ?? []
    list.push(variation)
    byProduct.set(variation.id_produto, list)
  }

  return rows.map((row) => {
    const name = (row.Nome ?? '').trim() || `Produto ${row.id_produto}`
    const description = (row['Descrição'] ?? '').trim()
    const category = categoryOf(row.Categoria)
    const basePrice = number(row.Preco) ?? 0
    // Linhas sem preço e sem estoque não são tamanhos de verdade. O banco tem
    // várias criadas em branco (peso 1, preço e quantidade nulos) e elas
    // apareciam como "3 variações" no painel; aqui elas são ignoradas.
    const productVariations = (byProduct.get(row.id_produto) ?? [])
      .filter((variation) => number(variation.Preco) != null || number(variation.Quantidade) != null)
      .sort((a, b) => {
      const pa = number(a.Peso)
      const pb = number(b.Peso)
      if (pa == null && pb == null) return a.id - b.id
      if (pa == null) return 1
      if (pb == null) return -1
      return pa - pb || a.id - b.id
    })

    const seen = new Set<string>()
    const sizes = productVariations
      .map((variation) => {
        const price = number(variation.Preco) ?? basePrice
        return {
          label: variation.Peso == null ? '1 unidade' : `Peso ${weight(variation.Peso)}`,
          price,
          stock: Math.max(0, Math.trunc(number(variation.Quantidade) ?? 0)),
        }
      })
      .filter((size) => {
        // Tamanhos repetidos quebrariam a escolha no produto: fica só o primeiro.
        if (!Number.isFinite(size.price) || size.price < 0 || seen.has(size.label)) return false
        seen.add(size.label)
        return true
      })

    let slug = slugify(name)
    if (used.has(slug)) slug = `${slug}-${row.id_produto}`
    used.add(slug)

    const chosen = linkedPets(row, pets)
    const animals = chosen.length
      ? chosen
      : petsFor({ name, description: description || shortOf(description), category }, pets)

    return {
      id: row.id_produto,
      slug,
      name,
      category,
      animals,
      sizes: sizes.length ? sizes : [{ label: '1 unidade', price: basePrice, stock: Math.max(0, Math.trunc(number(row.Quantidade) ?? 0)) }],
      photo: (row.Imagem ?? '').trim() || undefined,
      short: shortOf(description),
      description,
      specs: [],
      howTo: '',
      care: '',
      ideal: '',
      art: defaultArt(category),
    }
  })
}

/** Both product tables at once (SELECT is allowed by the public read policy). */
async function fetchRows(): Promise<{ produtos: DbProduto[]; variacoes: DbVariacao[] }> {
  const [produtos, variacoes] = await Promise.all([
    supabase.from('Produtos').select('*').order('id_produto', { ascending: true }),
    supabase.from('variacoes_de_produtos').select('*').order('id', { ascending: true }),
  ])
  fail(produtos.error)
  fail(variacoes.error)
  return {
    produtos: (produtos.data ?? []) as DbProduto[],
    variacoes: (variacoes.data ?? []) as DbVariacao[],
  }
}

export interface Taxonomy {
  pets: Pet[]
  categories: { name: string; foto?: string }[]
  /** false quando as tabelas "Pets"/"Categorias" ainda não existem no banco. */
  ready: boolean
}

/**
 * Pets e categorias cadastrados no painel. Sem as tabelas (banco ainda não
 * migrado), o site segue com os padrões de src/lib/taxonomy.ts.
 */
export async function fetchTaxonomy(): Promise<Taxonomy> {
  const [pets, categorias] = await Promise.all([
    supabase.from('Pets').select('*').order('ordem', { ascending: true }).order('nome', { ascending: true }),
    supabase.from('Categorias').select('*').order('ordem', { ascending: true }).order('nome', { ascending: true }),
  ])

  if (pets.error || categorias.error) {
    return {
      pets: defaultPets,
      categories: defaultCategories.map((name) => ({ name })),
      ready: false,
    }
  }

  const petRows = (pets.data ?? []) as DbPet[]
  const categoryRows = (categorias.data ?? []) as DbCategoria[]

  return {
    pets: petRows.map((row) => ({
      id: row.id,
      name: row.nome,
      foto: (row.foto ?? '').trim() || undefined,
      words: splitWords(row.palavras),
    })),
    categories: categoryRows.map((row) => ({ name: row.nome, foto: (row.foto ?? '').trim() || undefined })),
    ready: true,
  }
}

export interface CatalogData extends Taxonomy {
  products: Product[]
}

/** Linhas cruas de pets e categorias, para editar no painel. */
export async function fetchTaxonomyRows(): Promise<{ pets: DbPet[]; categorias: DbCategoria[] }> {
  const [pets, categorias] = await Promise.all([
    supabase.from('Pets').select('*').order('ordem', { ascending: true }).order('nome', { ascending: true }),
    supabase.from('Categorias').select('*').order('ordem', { ascending: true }).order('nome', { ascending: true }),
  ])
  fail(pets.error)
  fail(categorias.error)
  return { pets: (pets.data ?? []) as DbPet[], categorias: (categorias.data ?? []) as DbCategoria[] }
}

/** Catalogue and taxonomy for every visitor. */
export async function fetchCatalog(): Promise<CatalogData> {
  const [{ produtos, variacoes }, taxonomy] = await Promise.all([fetchRows(), fetchTaxonomy()])
  return { ...taxonomy, products: buildProducts(produtos, variacoes, taxonomy.pets) }
}

/** Raw rows for the panel: products and every variation. */
export const fetchAdminData = fetchRows

/* --------------------- admin writes (password-checked) --------------------- */

// Every write goes through a SECURITY DEFINER function that checks the admin
// password inside the database before touching the tables. The browser never
// receives elevated credentials, and RLS stays closed for anonymous writes.

export async function createProduto(senha: string, input: ProdutoInput): Promise<number> {
  const { data, error } = await supabase.rpc('admin_criar_produto', {
    p_senha: senha,
    p_nome: input.Nome,
    p_descricao: input['Descrição'],
    p_preco: input.Preco,
    p_imagem: input.Imagem,
    p_quantidade: input.Quantidade,
    p_categoria: input.Categoria,
    p_pets: input.Pets,
  })
  if (error) throw rpcError(error)
  return Number(data)
}

export async function updateProduto(senha: string, id: number, input: ProdutoInput): Promise<void> {
  const { data, error } = await supabase.rpc('admin_atualizar_produto', {
    p_senha: senha,
    p_id: id,
    p_nome: input.Nome,
    p_descricao: input['Descrição'],
    p_preco: input.Preco,
    p_imagem: input.Imagem,
    p_quantidade: input.Quantidade,
    p_categoria: input.Categoria,
    p_pets: input.Pets,
  })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Produto não encontrado no banco.')
}

/** Variations are removed first so the foreign key never blocks the delete. */
export async function deleteProduto(senha: string, id: number): Promise<void> {
  const { data, error } = await supabase.rpc('admin_excluir_produto', { p_senha: senha, p_id: id })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Produto não encontrado no banco.')
}

export async function salvarPet(senha: string, input: PetInput): Promise<number> {
  const { data, error } = await supabase.rpc('admin_salvar_pet', {
    p_senha: senha,
    p_id: input.id ?? null,
    p_nome: input.nome,
    p_foto: input.foto,
    p_palavras: input.palavras,
    p_ordem: input.ordem,
  })
  if (error) throw rpcError(error)
  return Number(data)
}

export async function excluirPet(senha: string, id: number): Promise<void> {
  const { data, error } = await supabase.rpc('admin_excluir_pet', { p_senha: senha, p_id: id })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Pet não encontrado no banco.')
}

export async function salvarCategoria(senha: string, input: CategoriaInput): Promise<number> {
  const { data, error } = await supabase.rpc('admin_salvar_categoria', {
    p_senha: senha,
    p_id: input.id ?? null,
    p_nome: input.nome,
    p_foto: input.foto,
    p_ordem: input.ordem,
  })
  if (error) throw rpcError(error)
  return Number(data)
}

export async function excluirCategoria(senha: string, id: number): Promise<void> {
  const { data, error } = await supabase.rpc('admin_excluir_categoria', { p_senha: senha, p_id: id })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Categoria não encontrada no banco.')
}

export async function uploadFoto(senha: string, file: File): Promise<string> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      const comma = result.indexOf(',')
      resolve(comma >= 0 ? result.slice(comma + 1) : result)
    }
    reader.onerror = () => reject(reader.error ?? new Error('Não foi possível ler o arquivo.'))
    reader.readAsDataURL(file)
  })
  const { data, error } = await supabase.functions.invoke('upload-foto', {
    body: { senha, data: base64, mime: file.type || 'image/jpeg' },
  })
  if (error) throw new Error(error.message || 'Falha no envio da foto.')
  if (data?.error) throw new Error(String(data.error))
  if (!data?.url) throw new Error('O envio não retornou o endereço da foto.')
  return String(data.url)
}

export async function createVariacao(senha: string, input: VariacaoInput): Promise<void> {
  const { error } = await supabase.rpc('admin_criar_variacao', {
    p_senha: senha,
    p_id_produto: input.id_produto,
    p_peso: input.Peso,
    p_preco: input.Preco,
    p_quantidade: input.Quantidade,
  })
  if (error) throw rpcError(error)
}

export async function updateVariacao(senha: string, id: number, input: Omit<VariacaoInput, 'id_produto'>): Promise<void> {
  const { data, error } = await supabase.rpc('admin_atualizar_variacao', {
    p_senha: senha,
    p_id: id,
    p_peso: input.Peso,
    p_preco: input.Preco,
    p_quantidade: input.Quantidade,
  })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Variação não encontrada no banco.')
}

export async function deleteVariacao(senha: string, id: number): Promise<void> {
  const { data, error } = await supabase.rpc('admin_excluir_variacao', { p_senha: senha, p_id: id })
  if (error) throw rpcError(error)
  if (data === false) throw new Error('Variação não encontrada no banco.')
}
