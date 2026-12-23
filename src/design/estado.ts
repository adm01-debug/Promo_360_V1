// Como a tela diz "como está". Cinza é o estado de quem não tem dado: silêncio não é saúde.
import type { Sentido } from './formato'
import type { NomeDoIcone } from './icones'

/** Estado de qualquer dado mostrado: só `ok` tem valor para desenhar. */
export type EstadoDoDado =
  | 'ok'
  | 'sem-dado'
  | 'aguardando-implantacao'
  | 'historico-em-formacao'
  | 'carregando'
  | 'erro'
  | 'sem-permissao'

export const ESTADOS_DO_DADO: readonly EstadoDoDado[] = [
  'ok',
  'sem-dado',
  'aguardando-implantacao',
  'historico-em-formacao',
  'carregando',
  'erro',
  'sem-permissao',
]

/** Tom de pílula. `destaque` é a cor da casa e nunca indica estado; `ok`, `ambar` e `critico` são o semáforo. */
export type Tom = 'neutro' | 'cinza' | 'ok' | 'ambar' | 'critico' | 'destaque'

export const CLASSE_DO_TOM: Record<Tom, string> = {
  neutro: 'border border-borda bg-relevo text-texto',
  cinza: 'bg-cinza-fundo text-cinza-texto',
  ok: 'bg-ok-fundo text-ok-texto',
  ambar: 'bg-ambar-fundo text-ambar-texto',
  critico: 'bg-critico-fundo text-critico-texto',
  destaque: 'bg-destaque-suave text-destaque-texto',
}

/** Só a cor do texto de cada tom, para número e legenda fora de pílula. */
export const TEXTO_DO_TOM: Record<Tom, string> = {
  neutro: 'text-texto',
  cinza: 'text-cinza-texto',
  ok: 'text-ok-texto',
  ambar: 'text-ambar-texto',
  critico: 'text-critico-texto',
  destaque: 'text-destaque-texto',
}

export type CorDoSemaforo = 'verde' | 'amarelo' | 'vermelho' | 'cinza'

export const TOM_DO_SEMAFORO: Record<CorDoSemaforo, Tom> = {
  verde: 'ok',
  amarelo: 'ambar',
  vermelho: 'critico',
  cinza: 'cinza',
}

/** Estado nunca vem só pela cor: cada cor tem o seu ícone e a sua palavra. */
export const ICONE_DO_SEMAFORO: Record<CorDoSemaforo, NomeDoIcone> = {
  verde: 'ok',
  amarelo: 'atencao',
  vermelho: 'critico',
  cinza: 'sem-dado',
}

/** Cor ausente ou desconhecida cai em cinza. */
export function corDoSemaforo(cor: unknown): CorDoSemaforo {
  return cor === 'verde' || cor === 'amarelo' || cor === 'vermelho' ? cor : 'cinza'
}

/** Gravidade de alerta e de item da lista de atenção. */
export type Gravidade = 'critica' | 'atencao' | 'informativa'

export const TOM_DA_GRAVIDADE: Record<Gravidade, Tom> = {
  critica: 'critico',
  atencao: 'ambar',
  informativa: 'cinza',
}

const TOM_POR_ESTADO_DA_FICHA: Record<string, Tom> = {
  'aguardando implantação': 'cinza',
  'liga em parte': 'ambar',
}

/** Tom do estado escrito na ficha do painel. Desconhecido cai em cinza; nunca devolve `ok`. */
export function tomDoEstado(estado: string): Tom {
  return TOM_POR_ESTADO_DA_FICHA[estado.trim().toLowerCase()] ?? 'cinza'
}

/** Subir é bom ou ruim conforme o sentido do indicador. Sem sentido definido, ou parado, é neutro. */
export function tomDaComparacao(valor: number, sentido: Sentido): Tom {
  if (valor === 0 || sentido === 'neutro') return 'cinza'
  const subiu = valor > 0
  return subiu === (sentido === 'maior-melhor') ? 'ok' : 'critico'
}
