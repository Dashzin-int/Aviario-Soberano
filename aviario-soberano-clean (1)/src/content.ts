// Every string and seed record the store shows lives in this file.
// Edit here to rebrand; components only read from it.

import { pets, petsFor } from './lib/taxonomy'

export const brand = {
  name: 'Aviário Soberano',
  shortName: 'Aviário',
  tagline: 'Ração, gaiola e carinho para o seu pet.',
  /** WhatsApp in international format, digits only: 55 + DDD + number. */
  whatsapp: '5541995769499',
  whatsappLabel: '(41) 99576-9499',
  address: 'Rua Ascendino Pessoa Maciel, 269 — Vila Garcia, Paranaguá/PR',
  hours: 'Seg a sex, das 9h às 12h e das 13h30 às 18h',
  opened: '25 de março de 2026',
  instagram: '@aviariosoberano',
  instagramUrl: 'https://www.instagram.com/aviariosoberano',
  facebook: 'Aviário Soberano',
  facebookUrl: 'https://www.facebook.com/share/1ADLM3hc3w/?mibextid=wwXIfr',
  email: 'contato@aviariosoberano.com.br',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rua+Ascendino+Pessoa+Maciel,+269+-+Vila+Garcia,+Paranagu%C3%A1+-+PR',
  currency: 'BRL',
}

export const PHOTOS: { logo: string; logoMark: string; hero?: string; about?: string; store?: string; products: Record<string, string | undefined> } = {
  /** Full logo artwork: silhouettes plus the shop name. Used in the footer and as favicon. */
  logo: '/images/logo-aviario.jpg',
  /** Same artwork cropped to the silhouettes, for the small header mark. */
  logoMark: '/images/logo-mark.jpg',
  hero: '/images/hero-aviario.jpg',
  about: '/images/about-aviario.jpg',
  /** Photo of the shop, used on the home and contact pages. */
  store: '/images/about-aviario.jpg',
  /** Product packshots. Empty falls back to the SVG stand-ins below. */
  products: {},
}

export const nav = [
  { label: 'Catálogo', to: '/shop' },
  { label: 'Nossa loja', to: '/about' },
  { label: 'Contato', to: '/contact' },
]

export const hero = {
  eyebrow: 'Vila Garcia, Paranaguá',
  title: ['Ração, gaiola e', 'conselho de quem entende'],
  body: 'Ração, acessório e gaiola para cães, gatos, aves e roedores — com quem conhece o assunto do outro lado do balcão. Você escolhe aqui e fecha o pedido no WhatsApp.',
  cta: 'Ver catálogo',
  message: 'Olá! Vim pelo site do Aviário Soberano e gostaria de uma indicação.',
  cards: ['racao-calopsita', 'gaiola-calopsita', 'combo-calopsita-iniciante'],
}

export type ArtKind = 'bag' | 'cage' | 'combo' | 'bowl' | 'toy'
/** Categorias são livres: a lista real vem da tabela Produtos. */
export type Category = string
export type Animal = string
/** Pets atendidos. A lista completa fica em src/lib/taxonomy.ts. */
export const animals: Animal[] = pets.map((pet) => pet.name)
/** Ordem preferida das categorias; as que não estão aqui entram depois, em A–Z. */
export const categories: Category[] = [
  'Rações',
  'Misturas',
  'Sementes',
  'Petisco',
  'Cosmético',
  'Vitamina',
  'Veneno',
  'Utensílio',
]

export interface Art {
  kind: ArtKind
  /** Main colour of the pack or product. */
  fill: string
  /** Cap, label band or trim colour. */
  cap: string
  /** Secondary body colour. */
  body?: string
}

export interface Size {
  label: string
  /** Price for Pix or cash. */
  price: number
  /** Optional card price, when the shop charges a different value on credit/debit. */
  cardPrice?: number
  /** Units in stock for this size, when it comes from the database. */
  stock?: number
}

export interface Spec {
  label: string
  value: string
}

export interface Product {
  /** Primary key in the database (Supabase `Produtos.id_produto`). */
  id?: number
  slug: string
  name: string
  category: Category
  /** Which pets the item is for. Empty means it shows only under "Todos". */
  animals?: Animal[]
  sizes: Size[]
  /** Exactly three products carry this flag; the home shows them first. */
  featured?: boolean
  badge?: string
  /** Uploaded photo (data URL) or a path under public/. Undefined draws the SVG stand-in. */
  photo?: string
  short: string
  description: string
  specs: Spec[]
  howTo: string
  care: string
  ideal: string
  art: Art
}

/** Fallback drawing per category, used when a product has no photo. */
export const defaultArt = (category: Category): Art => {
  switch (category) {
    case 'Gaiolas':
      return { kind: 'cage', fill: '#f1ece3', cap: '#332d24', body: '#d8d0c0' }
    case 'Combos':
      return { kind: 'combo', fill: '#f0d9b5', cap: '#b87724', body: '#fbf1e0' }
    case 'Acessórios':
      return { kind: 'bowl', fill: '#f4f1ea', cap: '#b9773f', body: '#e4ded2' }
    default:
      return { kind: 'bag', fill: '#e9b04a', cap: '#7a4a1e', body: '#f7e3bb' }
  }
}

// Base catalogue: generic example items the admin edits, replaces or deletes.
export const products: Product[] = [
  {
    slug: 'racao-calopsita',
    name: 'Ração Premium para Calopsita',
    category: 'Rações',
    animals: ['Aves'],
    sizes: [
      { label: '500 g', price: 24.9 },
      { label: '1 kg', price: 39.9 },
      { label: '2 kg', price: 69.9 },
    ],
    featured: true,
    badge: 'Mais vendido',
    short: 'Mistura de sementes limpas e balanceadas para calopsitas.',
    description:
      'Nossa mistura mais pedida: painço, aveia, alpiste e girassol na proporção certa para calopsitas adultas, sem pó e sem sementes quebradas. Embalada aqui na loja em potes que fecham bem.',
    specs: [
      { label: 'Indicação', value: 'Calopsitas adultas' },
      { label: 'Composição', value: 'Painço, alpiste, aveia em flocos, girassol e colza' },
      { label: 'Pesos', value: '500 g, 1 kg e 2 kg' },
      { label: 'Origem', value: 'Embalada na loja, em Paranaguá' },
    ],
    howTo: 'Sirva de uma a duas colheres de sopa por dia, em comedouro limpo. Complete com água fresca e retire as cascas antes de repor.',
    care: 'Guarde em pote fechado, longe do sol e da umidade. Consuma em até 60 dias depois de aberto.',
    ideal: 'Calopsitas adultas e filhotes já desmamados.',
    art: { kind: 'bag', fill: '#e9b04a', cap: '#7a4a1e', body: '#f7e3bb' },
  },
  {
    slug: 'racao-papagaio',
    name: 'Ração Extrudada para Papagaio',
    category: 'Rações',
    animals: ['Aves'],
    sizes: [{ label: '1,5 kg', price: 64.9 }],
    badge: 'Novo',
    short: 'Extrudado colorido que complementa a alimentação de papagaios.',
    description:
      'Extrudado crocante com frutas e oleaginosas, pensado para papagaios de grande porte. Ajuda a reduzir a seleção de sementes e deixa a alimentação mais completa no dia a dia.',
    specs: [
      { label: 'Indicação', value: 'Papagaios e araras' },
      { label: 'Composição', value: 'Milho, soja, frutas desidratadas e óleos vegetais' },
      { label: 'Peso', value: '1,5 kg' },
      { label: 'Embalagem', value: 'Saco com zíper para conservar' },
    ],
    howTo: 'Ofereça cerca de 40 g por dia, divididos em duas porções. Deixe sempre frutas e verduras à parte e água limpa.',
    care: 'Feche bem o zíper depois de servir. Evite deixar a ração no comedouro por mais de um dia em dias quentes.',
    ideal: 'Papagaios-verdadeiros, araras e aves de grande porte.',
    art: { kind: 'bag', fill: '#8fae63', cap: '#3d5c2c', body: '#e6eccf' },
  },
  {
    slug: 'racao-coelho',
    name: 'Ração para Coelho Adulto',
    category: 'Rações',
    animals: ['Roedores'],
    sizes: [
      { label: '1 kg', price: 27.5 },
      { label: '2 kg', price: 46.9 },
    ],
    short: 'Pellets de alfafa e cereais para coelhos a partir de 6 meses.',
    description:
      'Pellets firmes, com fibra de alfafa e cereais, para manter o intestino do coelho funcionando bem. Sem corantes e sem açúcar adicionado — o feno continua sendo a base da dieta.',
    specs: [
      { label: 'Indicação', value: 'Coelhos adultos (a partir de 6 meses)' },
      { label: 'Composição', value: 'Feno de alfafa, trigo, cevada e vitaminas' },
      { label: 'Pesos', value: '1 kg e 2 kg' },
      { label: 'Fibra', value: 'Mínimo de 18%' },
    ],
    howTo: 'Sirva cerca de 2% do peso do animal por dia. Mantenha feno à vontade e água sempre fresca.',
    care: 'Troque o conteúdo do comedouro diariamente para evitar umidade. Guarde o saco bem fechado.',
    ideal: 'Coelhos adultos, incluindo raças anãs.',
    art: { kind: 'bag', fill: '#e0a45a', cap: '#7d5324', body: '#f6e6cd' },
  },
  {
    slug: 'racao-gatos',
    name: 'Ração para Gatos Castrados',
    category: 'Rações',
    animals: ['Gatos'],
    sizes: [{ label: '3 kg', price: 119.9 }],
    short: 'Fórmula com menos gordura para gatos castrados e de casa.',
    description:
      'Ração seca com controle calórico e proteína de frango, para gatos castrados que passam o dia dentro de casa. Contém taurina e prebióticos para a digestão.',
    specs: [
      { label: 'Indicação', value: 'Gatos adultos castrados' },
      { label: 'Composição', value: 'Farinha de frango, arroz, cevada, taurina e prebióticos' },
      { label: 'Peso', value: '3 kg' },
      { label: 'Proteína', value: 'Mínimo de 30%' },
    ],
    howTo: 'Siga a tabela da embalagem conforme o peso do gato. Deixe água limpa ao lado do comedouro e evite misturar com comida humana.',
    care: 'Lacre o pacote depois de aberto e guarde em local seco. Ração úmida pode entrar no rodízio, à parte.',
    ideal: 'Gatos adultos castrados, de casa ou apartamento.',
    art: { kind: 'bag', fill: '#5f9ea0', cap: '#1f4b4d', body: '#dcebe9' },
  },
  {
    slug: 'racao-caes',
    name: 'Ração para Cães Adultos',
    category: 'Rações',
    animals: ['Cães'],
    sizes: [{ label: '10 kg', price: 189.9 }],
    short: 'Saco econômico de ração seca para cães adultos de porte médio.',
    description:
      'Ração com frango e arroz, para cães adultos de porte médio que precisam de uma alimentação equilibrada no dia a dia. Saco de 10 kg, ideal para quem tem mais de um cão em casa.',
    specs: [
      { label: 'Indicação', value: 'Cães adultos de porte médio' },
      { label: 'Composição', value: 'Farinha de frango, arroz integral, beterraba e vitaminas' },
      { label: 'Peso', value: '10 kg' },
      { label: 'Proteína', value: 'Mínimo de 25%' },
    ],
    howTo: 'Divida a porção diária em duas refeições, sempre com água fresca ao lado. A quantidade varia com peso e atividade.',
    care: 'Mantenha o saco fechado e apoiado sobre um estrado, nunca direto no chão. Consuma em até 90 dias depois de aberto.',
    ideal: 'Cães adultos a partir de 1 ano, de 10 a 25 kg.',
    art: { kind: 'bag', fill: '#c4735a', cap: '#5c2f22', body: '#f3ddd5' },
  },
  {
    slug: 'gaiola-calopsita',
    name: 'Gaiola para Calopsita com Poleiro',
    category: 'Gaiolas',
    animals: ['Aves'],
    sizes: [{ label: '1 unidade', price: 219 }],
    featured: true,
    badge: 'Destaque',
    short: 'Gaiola de aço com poleiros, comedouros e bandeja removível.',
    description:
      'Gaiola espaçosa para uma ou duas calopsitas, com pintura atóxica, dois poleiros de madeira e bandeja fácil de limpar. Porta com trava de segurança e espaço para pendurar brinquedos.',
    specs: [
      { label: 'Medidas', value: '46 × 36 × 58 cm (L × P × A)' },
      { label: 'Material', value: 'Aço com pintura atóxica' },
      { label: 'Inclui', value: '2 poleiros, 2 comedouros e 1 bebedouro' },
      { label: 'Montagem', value: 'Encaixe, sem ferramentas' },
    ],
    howTo: 'Monte sobre uma superfície plana, longe de corrente de ar e do sol direto. Deixe um dos poleiros mais alto, onde a ave dorme.',
    care: 'Forre a bandeja com jornal e troque todos os dias. Lave a grade e os potes com água e sabão neutro uma vez por semana.',
    ideal: 'Calopsitas, periquitos e aves de porte pequeno.',
    art: { kind: 'cage', fill: '#f1ece3', cap: '#332d24', body: '#d8d0c0' },
  },
  {
    slug: 'viveiro-passaros',
    name: 'Viveiro para Pássaros 60 cm',
    category: 'Gaiolas',
    animals: ['Aves'],
    sizes: [{ label: '1 unidade', price: 349 }],
    badge: 'Amplo',
    short: 'Viveiro horizontal para várias aves pequenas, com dois andares.',
    description:
      'Viveiro horizontal de 60 cm, com dois andares e escada interna, para criadores com várias aves pequenas. A porta frontal grande facilita a troca de água e comida.',
    specs: [
      { label: 'Medidas', value: '60 × 40 × 70 cm (L × P × A)' },
      { label: 'Material', value: 'Aço galvanizado' },
      { label: 'Inclui', value: '3 poleiros, 4 comedouros e escada' },
      { label: 'Capacidade', value: 'De 2 a 6 aves pequenas' },
    ],
    howTo: 'Posicione em local ventilado, com meia-sombra. Distribua os poleiros em alturas diferentes e evite superlotar.',
    care: 'Limpe a bandeja diariamente e faça uma limpeza completa a cada semana. Verifique as travas da porta antes de pendurar brinquedos.',
    ideal: 'Periquitos, canários e outras aves de pequeno porte.',
    art: { kind: 'cage', fill: '#e9e4d8', cap: '#4a4034', body: '#cfc7b6' },
  },
  {
    slug: 'gaiola-hamster',
    name: 'Gaiola para Hamster com Roda',
    category: 'Gaiolas',
    animals: ['Roedores'],
    sizes: [{ label: '1 unidade', price: 149.9 }],
    short: 'Gaiola compacta com roda, casinha e bebedouro para hamsters.',
    description:
      'Gaiola de plástico e arame com bandeja funda, roda silenciosa, casinha e bebedouro acoplado. Compacta para apartamento e fácil de desmontar para lavar.',
    specs: [
      { label: 'Medidas', value: '38 × 28 × 30 cm' },
      { label: 'Material', value: 'Plástico atóxico e arame' },
      { label: 'Inclui', value: 'Roda, casinha e bebedouro' },
      { label: 'Bandeja', value: 'Removível' },
    ],
    howTo: 'Monte com forração de maravalha, deixe a casinha na área mais quieta e a roda longe do bebedouro.',
    care: 'Troque a forração duas vezes por semana. Lave a roda e a bandeja com água morna e sabão neutro.',
    ideal: 'Hamsters sírios e anões.',
    art: { kind: 'cage', fill: '#e6e9e0', cap: '#3f4a3a', body: '#cdd4c4' },
  },
  {
    slug: 'combo-calopsita-iniciante',
    name: 'Combo Calopsita Iniciante',
    category: 'Combos',
    animals: ['Aves'],
    sizes: [{ label: 'Kit completo', price: 279 }],
    featured: true,
    badge: 'Combo',
    short: 'Gaiola, ração e bebedouro: tudo para começar com uma calopsita.',
    description:
      'O kit que a gente monta para quem está chegando agora: a gaiola do destaque, 500 g da ração premium e um bebedouro extra. Sai mais barato do que comprar separado e evita a viagem dupla.',
    specs: [
      { label: 'Inclui', value: 'Gaiola 46 cm, ração 500 g e bebedouro' },
      { label: 'Economia', value: 'Cerca de 12% em relação ao avulso' },
      { label: 'Indicação', value: 'Primeira calopsita' },
      { label: 'Montagem', value: 'Gaiola já vem montada na entrega' },
    ],
    howTo: 'Monte a gaiola na sombra, coloque ração e água e deixe a ave descansar por um dia antes de brincar muito.',
    care: 'Siga as instruções de cada item do kit. A ração vai em pote fechado e a gaiola pede limpeza semanal.',
    ideal: 'Quem está começando na criação de calopsitas.',
    art: { kind: 'combo', fill: '#f0d9b5', cap: '#b87724', body: '#fbf1e0' },
  },
  {
    slug: 'combo-coelho',
    name: 'Combo Coelho Feliz',
    category: 'Combos',
    animals: ['Roedores'],
    sizes: [{ label: 'Kit completo', price: 259 }],
    short: 'Gaiola, ração e feno de alfafa para montar o cantinho do coelho.',
    description:
      'Gaiola com bandeja, 1 kg de ração para coelho adulto e 500 g de feno de alfafa. Um pacote fechado para quem está trazendo um coelho para casa ou renovando o estoque.',
    specs: [
      { label: 'Inclui', value: 'Gaiola, ração 1 kg e feno 500 g' },
      { label: 'Economia', value: 'Cerca de 10% em relação ao avulso' },
      { label: 'Indicação', value: 'Coelhos adultos' },
      { label: 'Entrega', value: 'Gaiola desmontada, com instruções' },
    ],
    howTo: 'Forre a bandeja, monte o comedouro e deixe o feno à vontade. Água fresca trocada todos os dias.',
    care: 'Troque o feno a cada dois dias e limpe a bandeja diariamente. Guarde a ração em pote fechado.',
    ideal: 'Coelhos adultos de porte pequeno e médio.',
    art: { kind: 'combo', fill: '#e8dcc4', cap: '#9a6a2b', body: '#f7efdf' },
  },
  {
    slug: 'kit-filhote',
    name: 'Kit Primeiros Dias do Filhote',
    category: 'Combos',
    animals: ['Cães', 'Gatos'],
    sizes: [{ label: 'Kit 4 peças', price: 139.9 }],
    short: 'Comedouro, bebedouro, brinquedo e tapete higiênico para o filhote.',
    description:
      'Quatro itens que todo filhote precisa na primeira semana: comedouro duplo, bebedouro, brinquedo de morder e um pacote de tapetes higiênicos. Um presente útil para quem acabou de adotar.',
    specs: [
      { label: 'Inclui', value: 'Comedouro duplo, bebedouro, brinquedo e 30 tapetes' },
      { label: 'Indicação', value: 'Filhotes de cães e gatos' },
      { label: 'Material', value: 'Cerâmica, inox e algodão' },
      { label: 'Embalagem', value: 'Caixa de presente' },
    ],
    howTo: 'Lave os potes antes do primeiro uso. Comece os tapetes perto do local onde o filhote dorme e vá movendo aos poucos.',
    care: 'Lave comedouro e bebedouro diariamente. Troque o tapete assim que estiver úmido.',
    ideal: 'Filhotes de cães e gatos recém-chegados em casa.',
    art: { kind: 'combo', fill: '#f2d6c4', cap: '#c2603a', body: '#fbeade' },
  },
  {
    slug: 'comedouro-ceramica',
    name: 'Comedouro Duplo de Cerâmica',
    category: 'Acessórios',
    animals: ['Cães', 'Gatos'],
    sizes: [{ label: '1 unidade', price: 34.9 }],
    short: 'Dois potes de cerâmica pesada que não deslizam no chão.',
    description:
      'Comedouro duplo de cerâmica esmaltada, pesado o bastante para não virar quando o pet come. Base antiderrapante e peças removíveis para lavar na pia.',
    specs: [
      { label: 'Medidas', value: '32 × 17 × 6 cm' },
      { label: 'Capacidade', value: '2 × 250 ml' },
      { label: 'Material', value: 'Cerâmica esmaltada' },
      { label: 'Cores', value: 'Branco com base terracota' },
    ],
    howTo: 'Encha um lado com ração e o outro com água. Lave antes do primeiro uso.',
    care: 'Pode ir à lava-louças. Evite bater na pia para não lascar o esmalte.',
    ideal: 'Cães e gatos pequenos e médios.',
    art: { kind: 'bowl', fill: '#f4f1ea', cap: '#b9773f', body: '#e4ded2' },
  },
  {
    slug: 'bebedouro-inox',
    name: 'Bebedouro Inox com Fixador',
    category: 'Acessórios',
    animals: ['Aves', 'Roedores'],
    sizes: [{ label: '1 unidade', price: 29.9 }],
    short: 'Bebedouro de inox que fixa na grade da gaiola ou do cercado.',
    description:
      'Bebedouro de aço inox com suporte de encaixe para grade. Não enferruja, não guarda cheiro e é fácil de retirar para trocar a água.',
    specs: [
      { label: 'Capacidade', value: '300 ml' },
      { label: 'Material', value: 'Aço inox 304' },
      { label: 'Fixação', value: 'Encaixe universal para grade' },
      { label: 'Medidas', value: '12 × 8 × 9 cm' },
    ],
    howTo: 'Encaixe na grade na altura do peito do animal e encha até a marca. Confira a trava antes de soltar.',
    care: 'Troque a água todos os dias e escove o fundo uma vez por semana para evitar limo.',
    ideal: 'Pássaros, hamsters, coelhos e filhotes.',
    art: { kind: 'bowl', fill: '#dfe4e6', cap: '#8a9499', body: '#f2f5f6' },
  },
  {
    slug: 'brinquedo-sisal',
    name: 'Brinquedo de Sisal para Gatos',
    category: 'Acessórios',
    animals: ['Gatos'],
    sizes: [{ label: '1 unidade', price: 24.9 }],
    short: 'Bola de sisal com penas para arranhar, bater e perseguir.',
    description:
      'Bola de sisal trançado com penas naturais, feita para gatos que gostam de arranhar e caçar. A corda ajuda a limpar as unhas e o barulho chama a atenção.',
    specs: [
      { label: 'Medidas', value: '8 cm de diâmetro' },
      { label: 'Material', value: 'Sisal natural e penas' },
      { label: 'Inclui', value: 'Corda com 40 cm para pendurar' },
      { label: 'Peso', value: '60 g' },
    ],
    howTo: 'Pendure na quina de um móvel ou deixe no chão para o gato bater. Supervisione as primeiras brincadeiras.',
    care: 'Recolha quando as penas estiverem soltando. Troque quando o sisal começar a desfiar.',
    ideal: 'Gatos adultos e filhotes a partir de 3 meses.',
    art: { kind: 'toy', fill: '#e7c58f', cap: '#8a5a2b', body: '#f5e6cd' },
  },
  {
    slug: 'feno-alfafa',
    name: 'Feno de Alfafa 500 g',
    category: 'Acessórios',
    animals: ['Roedores'],
    sizes: [{ label: '500 g', price: 19.9 }],
    short: 'Feno verde e cheiroso, base da alimentação de coelhos.',
    description:
      'Feno de alfafa selecionado, com talos macios e folhas verdes. É a base da dieta de coelhos e cobaias e ajuda no desgaste natural dos dentes.',
    specs: [
      { label: 'Indicação', value: 'Coelhos, cobaias e chinchilas' },
      { label: 'Peso', value: '500 g' },
      { label: 'Colheita', value: 'Safra recente, sem mofo' },
      { label: 'Embalagem', value: 'Saco ventilado' },
    ],
    howTo: 'Ofereça à vontade, em um canto do cercado ou em um feno. Complete sempre que baixar.',
    care: 'Guarde em local seco e ventilado. Descarte as partes que ficarem úmidas.',
    ideal: 'Coelhos adultos, cobaias e chinchilas.',
    art: { kind: 'bag', fill: '#b9b96a', cap: '#5f6626', body: '#eef0cf' },
  },
  {
    slug: 'ninho-madeira',
    name: 'Ninho de Madeira para Pássaros',
    category: 'Acessórios',
    animals: ['Aves'],
    sizes: [{ label: '1 unidade', price: 44.9 }],
    short: 'Casinha de madeira para descanso e postura de aves pequenas.',
    description:
      'Ninho de madeira macia com tampa removível e ganchos para fixar na grade. Serve de abrigo para dormir e de local de postura para casais.',
    specs: [
      { label: 'Medidas', value: '15 × 13 × 15 cm' },
      { label: 'Material', value: 'Madeira de pinus' },
      { label: 'Fixação', value: '2 ganchos para grade' },
      { label: 'Abertura', value: 'Tampa superior removível' },
    ],
    howTo: 'Fixe na parte alta da gaiola, longe da porta. Forre com maravalha limpa na época de postura.',
    care: 'Limpe a cada troca de ninhada e deixe secar bem antes de recolocar.',
    ideal: 'Periquitos, agapornis e canários.',
    art: { kind: 'cage', fill: '#e3c49a', cap: '#7a5228', body: '#f0ddc2' },
  },
]

/**
 * Pets de um produto: o que veio do banco ou, quando a tabela não guarda essa
 * informação, a dedução pelas palavras do nome/descrição (src/lib/taxonomy.ts).
 */
export const animalsOf = (product: Product): Animal[] =>
  product.animals?.length
    ? product.animals
    : petsFor({ name: product.name, description: product.description || product.short, category: product.category })

export const sortOptions = [
  { value: 'featured', label: 'Destaques' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'name', label: 'Nome (A–Z)' },
] as const

export const promises = [
  { title: 'Atendimento no WhatsApp', body: 'Quem responde é gente da loja. Tire dúvidas antes de comprar, sem robô.' },
  { title: 'Entrega em Paranaguá', body: 'Combinamos o frete na conversa e entregamos em até 48 h na região.' },
  { title: 'Retirada na loja', body: 'Peça pelo site e busque no balcão, no mesmo dia e sem taxa.' },
  { title: 'Troca facilitada', body: 'Produto com problema? Trocamos em até 7 dias, com nota e embalagem.' },
]

export const howToBuy = [
  { step: 1, name: 'Escolha no catálogo', body: 'Navegue por categoria ou busque pelo nome. Cada item mostra o preço e o que vem na embalagem.' },
  { step: 2, name: 'Chame no WhatsApp', body: 'O botão abre a conversa já com o produto escolhido. Se preferir, peça uma indicação para o seu pet.' },
  { step: 3, name: 'Combine e receba', body: 'Fechamos pagamento, entrega ou retirada por lá. Pix, dinheiro e cartão na entrega.' },
]

export const about = {
  eyebrow: 'Nossa loja',
  title: 'Uma loja para quem cria bichos com carinho',
  body: 'O Aviário Soberano abriu as portas em 25 de março de 2026, na Vila Garcia, com rações, gaiolas, viveiros, combos e acessórios para pássaros, coelhos, gatos e cães. Aqui a gente conhece o cliente pelo nome e ajuda a escolher o tamanho certo da gaiola.',
  stats: [
    { value: '2026', label: 'abertos desde 25 de março, na Vila Garcia' },
    { value: '9h–18h', label: 'seg a sex · pausa das 12h às 13h30' },
    { value: String(categories.length), label: 'categorias: ração, sementes, misturas, petiscos, utensílios e mais' },
  ],
  values: [
    { title: 'Escolha com calma', body: 'Nada de empurrar produto. Indicamos o tamanho certo de gaiola e a ração que combina com a sua criação.' },
    { title: 'Estoque de verdade', body: 'O que está no site está na prateleira. Se faltar, avisamos antes de você pagar.' },
    { title: 'Perto de você', body: 'Entregamos na região e você também pode retirar no balcão, no mesmo dia.' },
  ],
}

export const contact = {
  title: 'Fale com a gente',
  body: 'Dúvida sobre ração, tamanho de gaiola ou o pedido que você já fez? Chame no WhatsApp — a resposta sai rápido no horário da loja.',
  topics: ['Pedido e entrega', 'Ração e alimentação', 'Gaiolas e viveiros', 'Troca ou devolução', 'Outro assunto'],
  details: [
    { label: 'WhatsApp', value: brand.whatsappLabel },
    { label: 'Endereço', value: brand.address },
    { label: 'Horário', value: brand.hours },
    { label: 'Aberto desde', value: brand.opened },
  ],
  faq: [
    { q: 'Onde fica a loja e qual é o horário?', a: `Estamos na ${brand.address}. Atendemos de segunda a sexta, das 9h às 12h e das 13h30 às 18h. Sábados, domingos e feriados a loja fica fechada.` },
    { q: 'Como faço um pedido?', a: 'Escolha os produtos no catálogo e toque em “Pedir no WhatsApp”. A conversa abre com o item e o preço; combinamos pagamento, entrega ou retirada por lá.' },
    { q: 'Vocês entregam fora de Paranaguá?', a: 'Entregamos em Paranaguá e cidades vizinhas. Para outras regiões, enviamos por transportadora — o valor é combinado no WhatsApp.' },
    { q: 'Posso retirar na loja?', a: 'Pode. Avise na conversa que prefere retirar e separamos o pedido para o mesmo dia, no horário da loja.' },
    { q: 'Quais são as formas de pagamento?', a: 'Pix, dinheiro e cartão de crédito ou débito na entrega e na retirada.' },
    { q: 'Como funcionam as trocas?', a: 'Trocamos produtos sem uso em até 7 dias, com nota e embalagem. Fale com a gente no WhatsApp informando o número do pedido.' },
  ],
}

export const footer = {
  blurb: 'Rações, gaiolas, combos e acessórios para pássaros, coelhos, gatos e cães. Na Vila Garcia, em Paranaguá, com atendimento no WhatsApp.',
  columns: [
    {
      title: 'Comprar',
      links: [
        { label: 'Todos os produtos', to: '/shop' },
        ...animals.map((animal) => ({ label: animal, to: `/shop?animal=${encodeURIComponent(animal)}` })),
      ],
    },
    { title: 'Ajuda', links: [{ label: 'Contato', to: '/contact' }, { label: 'Como comprar', to: '/contact' }, { label: 'Trocas e devoluções', to: '/contact' }] },
    { title: 'A loja', links: [{ label: 'Nossa história', to: '/about' }] },
  ],
  legal: '© 2026 Aviário Soberano. Loja demonstrativa: o pedido é fechado no WhatsApp.',
}

export const socials = [
  { label: 'Instagram', value: '@aviariosoberano', href: brand.instagramUrl, icon: 'instagram' as const },
  { label: 'Facebook', value: '@aviariosoberano', href: brand.facebookUrl, icon: 'facebook' as const },
]

export const store = {
  eyebrow: 'Nossa loja',
  title: 'Venha conhecer o Aviário na Vila Garcia',
  body: 'Abrimos em 25 de março de 2026 e é aqui que os clientes encontram ração, gaiola e conversa boa. Passa na loja para ver as gaiolas montadas, conhecer as rações de perto e escolher com calma.',
}

export const notFound = {
  title: 'Essa página voou',
  body: 'O link pode estar velho ou o produto saiu de linha. Veja o catálogo ou fale com a gente no WhatsApp.',
}
