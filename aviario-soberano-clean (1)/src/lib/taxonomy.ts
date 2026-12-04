// Quem o site atende e como cada produto é ligado a um pet.
//
// Para ADICIONAR um pet: copie um bloco abaixo e ajuste `name`, `keywords` e,
// se quiser, `art` (a silhueta usada nos corredores da home). Ele passa a
// aparecer nos filtros do catálogo, na home e nos links do rodapé.
// Para REMOVER: apague o bloco. Nada mais precisa ser mudado.
//
// O banco (tabela Produtos) não guarda o pet de cada item, então o vínculo é
// feito pelas palavras do nome e da descrição — por isso `keywords` importa.

export interface PetArt {
  src: string
  width: number
  height: number
}

export interface Pet {
  /** Nome mostrado nos filtros, na home e no rodapé. */
  name: string
  /** Palavras (no nome ou na descrição) que marcam o produto como deste pet. */
  keywords: string[]
  /**
   * Categorias em que o pet entra quando nenhuma palavra-chave aparece.
   * Útil para itens genéricos, como um shampoo "para pet".
   */
  categories?: string[]
  /** Silhueta da home. Sem arte, o corredor mostra as iniciais do nome. */
  art?: PetArt
}

export const pets: Pet[] = [
  {
    name: 'Cães',
    art: { src: '/images/pets/cao.png', width: 216, height: 251 },
    keywords: ['cão', 'cães', 'cao', 'caes', 'cachorro', 'cachorros', 'dog', 'dogs', 'filhote', 'filhotes', 'molecão', 'molecao', 'pedigree'],
    categories: ['Petisco', 'Cosmético'],
  },
  {
    name: 'Gatos',
    art: { src: '/images/pets/gato.png', width: 170, height: 251 },
    keywords: ['gato', 'gatos', 'gata', 'gatas', 'felino', 'felinos', 'cat'],
    categories: ['Cosmético'],
  },
  {
    name: 'Aves',
    art: { src: '/images/pets/ave.png', width: 235, height: 251 },
    keywords: [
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
    art: { src: '/images/pets/roedor.png', width: 248, height: 251 },
    keywords: ['roedor', 'roedores', 'hamster', 'hamsters', 'coelho', 'coelhos', 'cobaia', 'cobaias', 'chinchila', 'chinchilas', 'porquinho'],
  },
]

/** Compara palavras sem acento, caixa ou pontuação ("Trinca-Ferro" = "trinca ferro"). */
const flat = (value: string) =>
  ` ${value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `

/** Nomes dos pets, na ordem em que aparecem no site. */
export const animals: string[] = pets.map((pet) => pet.name)

/**
 * Pets de um produto. A descrição manda mais que o nome (nomes de marca às
 * vezes citam outro bicho); se nada casar, valem as categorias padrão do pet.
 */
export function petsFor(input: { name?: string | null; description?: string | null; category?: string | null }): string[] {
  const hits = (text: string) => pets.filter((pet) => pet.keywords.some((word) => text.includes(flat(word))))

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
 * Categorias que existem de fato: as preferidas primeiro, depois as que vieram
 * do banco em ordem alfabética. `extra` mantém na lista uma categoria escolhida
 * na URL mesmo que ainda não tenha produto.
 */
export function categoriesOf(products: { category: string }[], preferred: string[], extra?: string | null): string[] {
  const inUse = [...new Set(products.map((product) => product.category).filter(Boolean))]
  const ordered = [
    ...preferred.filter((category) => inUse.includes(category)),
    ...inUse.filter((category) => !preferred.includes(category)).sort((a, b) => a.localeCompare(b, 'pt-BR')),
  ]
  const chosen = (extra ?? '').trim()
  if (chosen && !ordered.includes(chosen)) ordered.push(chosen)
  return ordered
}
