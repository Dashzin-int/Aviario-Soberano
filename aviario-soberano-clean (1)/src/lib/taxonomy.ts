// Quem o site atende (pets) e como cada produto é ligado a um pet.
//
// Os pets e as categorias ficam no banco (tabelas "Pets" e "Categorias") e são
// editados em /admin → abas "Pets" e "Categorias". As listas abaixo são o
// padrão usado só quando o banco ainda não foi migrado (rode
// supabase/pets-e-categorias.sql) ou enquanto a leitura não chega.
//
// Produto → pet: a coluna Produtos."Pets" guarda os ids escolhidos no painel.
// Quando ela está vazia, o site tenta adivinhar pelas palavras do nome e da
// descrição (as palavras são editáveis em cada pet, no painel).

export interface PetArt {
  src: string
  width: number
  height: number
}

export interface Pet {
  /** Id na tabela "Pets". Ausente nos pets padrão antes do banco carregar. */
  id?: number
  /** Nome mostrado nos filtros, na home e no rodapé. */
  name: string
  /** Foto mostrada nos filtros, na home e no painel. Sem foto, iniciais. */
  foto?: string
  /** Palavras (no nome ou na descrição) que marcam o produto como deste pet. */
  words: string[]
  /** Categorias em que o pet entra quando nenhuma palavra-chave aparece. */
  categories?: string[]
}

/** Padrão de fábrica, usado enquanto o banco não responde. */
export const defaultPets: Pet[] = [
  {
    name: 'Cães',
    foto: '/images/pets/cao.png',
    words: ['cão', 'cães', 'cao', 'caes', 'cachorro', 'cachorros', 'dog', 'dogs', 'filhote', 'filhotes', 'molecão', 'molecao', 'pedigree'],
    categories: ['Petisco', 'Cosmético'],
  },
  {
    name: 'Gatos',
    foto: '/images/pets/gato.png',
    words: ['gato', 'gatos', 'gata', 'gatas', 'felino', 'felinos', 'cat'],
    categories: ['Cosmético'],
  },
  {
    name: 'Aves',
    foto: '/images/pets/ave.png',
    words: [
      'ave',
      'aves',
      'pássaro',
      'pássaros',
      'passaro',
      'passaros',
      'calopsita',
      'calopsitas',
      'coleiro',
      'coleiros',
      'coleira',
      'canário',
      'canario',
      'canários',
      'papagaio',
      'papagaios',
      'arara',
      'araras',
      'periquito',
      'periquitos',
      'agapornis',
      'trinca-ferro',
      'galinha',
      'pintinho',
      'semente',
      'sementes',
      'alpiste',
      'painço',
      'painco',
      'girassol',
      'quirera',
    ],
    categories: ['Misturas', 'Sementes', 'Vitamina'],
  },
  {
    name: 'Roedores',
    foto: '/images/pets/roedor.png',
    words: ['roedor', 'roedores', 'hamster', 'hamsters', 'coelho', 'coelhos', 'cobaia', 'cobaias', 'chinchila', 'chinchilas', 'porquinho'],
  },
]

/** Nome antigo da mesma lista, usado por src/content.ts. */
export const pets = defaultPets

/** Ordem das categorias antes do banco carregar. */
export const defaultCategories = ['Rações', 'Misturas', 'Sementes', 'Petisco', 'Cosmético', 'Vitamina', 'Veneno', 'Utensílio']

/** Compara palavras sem acento, caixa ou pontuação ("Trinca-Ferro" = "trinca ferro"). */
const flat = (value: string) =>
  ` ${value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `

/** "cão, cães , cachorro" → ['cão', 'cães', 'cachorro']. */
export const splitWords = (value: string | null | undefined): string[] =>
  (value ?? '')
    .split(/[,;\n]+/)
    .map((word) => word.trim())
    .filter(Boolean)

/**
 * Pets de um produto. A descrição manda mais que o nome (nomes de marca às
 * vezes citam outro bicho); se nada casar, valem as categorias padrão do pet.
 */
export function petsFor(
  input: { name?: string | null; description?: string | null; category?: string | null },
  pets: Pet[] = defaultPets,
): string[] {
  const hits = (text: string) => pets.filter((pet) => pet.words.some((word) => word && text.includes(flat(word))))

  const byDescription = hits(flat(input.description ?? ''))
  if (byDescription.length > 0) return byDescription.map((pet) => pet.name)

  const byName = hits(flat(input.name ?? ''))
  if (byName.length > 0) return byName.map((pet) => pet.name)

  const category = (input.category ?? '').trim()
  if (!category) return []
  const wanted = flat(category)
  return pets.filter((pet) => (pet.categories ?? []).some((option) => flat(option) === wanted)).map((pet) => pet.name)
}

/**
 * Categorias que existem de fato: as cadastradas no banco na ordem escolhida,
 * depois as que aparecem em produtos mas ainda não foram cadastradas (A–Z).
 * `extra` mantém na lista uma categoria escolhida na URL mesmo sem produto.
 */
export function categoriesOf(products: { category: string }[], preferred: string[], extra?: string | null): string[] {
  const inUse = [...new Set(products.map((product) => product.category).filter(Boolean))]
  const ordered = [
    ...preferred.filter((category, index) => preferred.indexOf(category) === index),
    ...inUse.filter((category) => !preferred.includes(category)).sort((a, b) => a.localeCompare(b, 'pt-BR')),
  ]
  const chosen = (extra ?? '').trim()
  if (chosen && !ordered.includes(chosen)) ordered.push(chosen)
  return ordered
}

/** Categorias com foto, para os filtros do catálogo. */
export interface CategoryImage {
  name: string
  foto?: string
}
