export const money = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: value % 1 === 0 ? 0 : 2 }).format(value)

/**
 * Preço fechado ou "Sob consulta". Produtos cadastrados só com nome e foto
 * ainda não têm preço no banco; mostrar R$ 0,00 daria a impressão de ser de graça.
 */
export const priceLabel = (value: number) => (Number.isFinite(value) && value > 0 ? money(value) : 'Sob consulta')
