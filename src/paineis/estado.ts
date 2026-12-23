/** Tom do selo. Não existe verde aqui de propósito: enquanto não há dado real, nada pode parecer saudável. */
export type Tom = 'cinza' | 'ambar'

export const SEM_DADO = 'sem dado'

const TOM_POR_ESTADO: Record<string, Tom> = {
  'aguardando implantação': 'cinza',
  'liga em parte': 'ambar',
}

/** Estado desconhecido cai em cinza — silêncio não é saúde. */
export function tomDoEstado(estado: string): Tom {
  return TOM_POR_ESTADO[estado.trim().toLowerCase()] ?? 'cinza'
}

export const CLASSE_DO_TOM: Record<Tom, string> = {
  cinza: 'bg-cinza-fundo text-cinza-texto',
  ambar: 'bg-ambar-fundo text-ambar-texto',
}
