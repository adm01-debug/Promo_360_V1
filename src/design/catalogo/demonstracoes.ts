// Valores de demonstração do catálogo interno de componentes (/dev/componentes).
// NÃO são números da empresa: nomes neutros e rotulados, nada que pareça cliente, pedido ou pessoa.
// Só pode ser importado dentro de src/design/catalogo/ (regra do ESLint).
import type { Etapa } from '../BarraEtapas'
import type { PassoDaCascata } from '../Cascata'
import type { PessoaComparada } from '../ComparacaoLadoALado'
import type { Ponto } from '../graficos/geometria'
import type { Trilha } from '../LinhaDoDia'
import type { EtapaDoPedido } from '../LinhaDoPedido'
import type { ItemDeAtencao } from '../ListaAtencao'
import type { Origem } from '../SeloOrigem'
import type { LinhaDeIndicador } from '../TabelaIndicadores'

export const FAIXA_DE_AVISO = 'demonstração de componentes — não são números da empresa'

/** "Agora" do catálogo: as horas de demonstração são contadas a partir da abertura da página. */
export const AGORA_DA_DEMONSTRACAO = new Date()

const haMinutos = (minutos: number) => new Date(AGORA_DA_DEMONSTRACAO.getTime() - minutos * 60_000).toISOString()

export const ORIGEM_A: Origem = {
  fonte: 'Sistema A',
  atualizadoEm: haMinutos(5),
  referenciaAbrir: 'https://sistema-a.exemplo.invalid/item/demonstracao',
}

export const ORIGEM_VELHA: Origem = { fonte: 'Sistema B', atualizadoEm: haMinutos(30 * 60) }

export const AVALIADO_HA_POUCO = haMinutos(1)
export const PREVISTA_DE_MANHA = haMinutos(4 * 60)

const dias = (valores: (number | null)[]): Ponto[] =>
  valores.map((valor, i) => ({ data: `2026-01-${String(i + 1).padStart(2, '0')}`, valor }))

export const SERIE_CHEIA = dias([12, 18, 15, 22, 27, 24, 31, 29, 35, 33, 38, 42])
export const SERIE_COM_BURACO = dias([12, 18, 15, null, null, 24, 31, 29, null, 33, 38, 42])
export const SERIE_CURTA = dias([12, null, 18])
export const SERIE_DE_BARRAS = dias([14, 22, 19, 26, 24, 30, 28])

export const ITENS_DE_ATENCAO: ItemDeAtencao[] = Array.from({ length: 9 }, (_, i) => ({
  id: `demonstracao-${i + 1}`,
  causa: `causa-${i + 1}`,
  titulo: `Item de demonstração ${i + 1}`,
  detalhe: i % 3 === 0 ? 'motivo crítico de demonstração' : 'motivo de demonstração',
  area: `Área ${String.fromCharCode(65 + (i % 4))}`,
  gravidade: i % 3 === 0 ? 'critica' : i % 3 === 1 ? 'atencao' : 'informativa',
  desde: haMinutos(40 + i * 55),
  referenciaAbrir: i % 4 === 3 ? null : `https://sistema-a.exemplo.invalid/item/${i + 1}`,
}))

export const LINHAS_DE_INDICADOR: LinhaDeIndicador[] = [
  {
    codigo: 'P00.F1.I01',
    nome: 'Indicador de demonstração A',
    definicao: 'Definição de demonstração: o que o indicador mede, em uma frase.',
    valor: 1284530,
    formato: 'moeda-curta',
    mediana: 980000,
    comparacao: { valor: 14, rotulo: 'contra o período anterior', sentido: 'maior-melhor' },
    meta: { alvo: 1500000, atingido: 86 },
    tendencia: SERIE_CHEIA,
    origem: ORIGEM_A,
    estado: 'ok',
  },
  {
    codigo: 'P00.F1.I02',
    nome: 'Indicador de demonstração B',
    definicao: 'Quanto menor, melhor.',
    valor: 200,
    formato: 'duracao',
    comparacao: { valor: 9.5, rotulo: 'contra o período anterior', sentido: 'menor-melhor' },
    meta: 'sua-meta',
    tendencia: SERIE_COM_BURACO,
    origem: ORIGEM_VELHA,
    estado: 'ok',
  },
  {
    codigo: 'P00.F1.I03',
    nome: 'Indicador de demonstração C',
    valor: 42.5,
    formato: 'percentual',
    comparacao: { valor: 0, rotulo: 'contra o período anterior', sentido: 'neutro' },
    meta: 'sua-meta',
    origem: ORIGEM_A,
    estado: 'ok',
  },
  { codigo: 'P00.F1.I04', nome: 'Indicador de demonstração D', valor: null, formato: 'inteiro', meta: 'sua-meta', estado: 'sem-dado' },
  {
    codigo: 'P00.F1.I05',
    nome: 'Indicador de demonstração E',
    valor: null,
    formato: 'inteiro',
    meta: 'sua-meta',
    estado: 'aguardando-implantacao',
  },
]

export const ETAPAS: Etapa[] = [
  { nome: 'Etapa 1', quantidade: 18, valor: 180000, diasParados: 1, gargalo: false, estado: 'ok' },
  { nome: 'Etapa 2', quantidade: 12, valor: 126000, diasParados: 2, gargalo: false, estado: 'ok' },
  { nome: 'Etapa 3', quantidade: 27, valor: 310000, diasParados: 6, gargalo: true, estado: 'ok' },
  { nome: 'Etapa 4', quantidade: 9, valor: 87000, diasParados: 1, gargalo: false, estado: 'ok' },
  { nome: 'Etapa 5', quantidade: null, valor: null, diasParados: null, gargalo: false, estado: 'aguardando-implantacao' },
]

export const PASSOS_DA_CASCATA: PassoDaCascata[] = [
  { rotulo: 'Preço de lista', valor: 100000, tipo: 'inicio' },
  { rotulo: 'Redução A', valor: 12000, tipo: 'reducao' },
  { rotulo: 'Redução B', valor: 41000, tipo: 'reducao' },
  { rotulo: 'Acréscimo A', valor: 5000, tipo: 'acrescimo' },
  { rotulo: 'Redução C', valor: 18000, tipo: 'reducao' },
  { rotulo: 'Margem de contribuição', valor: 34000, tipo: 'total' },
]

export const PASSOS_COM_BURACO: PassoDaCascata[] = PASSOS_DA_CASCATA.map((passo) =>
  passo.rotulo === 'Redução B' ? { ...passo, valor: null } : passo,
)

export const MAPA = {
  linhas: ['Linha A', 'Linha B', 'Linha C', 'Linha D'],
  colunas: ['08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h'],
  celulas: [
    [0, 3, 8, 12, 6, 2, 9, 14],
    [2, 5, 11, 15, null, null, 7, 10],
    [1, 1, 4, 6, 3, 0, 2, 5],
    [null, null, null, 9, 13, 8, 12, 16],
  ] as (number | null)[][],
}

export const TRILHAS: Trilha[] = [
  {
    nome: 'Trilha A',
    fonte: 'Sistema A',
    trechos: [
      { inicio: '08:00', fim: '10:10', estado: 'ativo' },
      { inicio: '10:10', fim: '10:40', estado: 'parado' },
      { inicio: '10:40', fim: '12:00', estado: 'ativo' },
      { inicio: '12:00', fim: '13:00', estado: 'fora_previsto' },
      { inicio: '13:00', fim: '16:20', estado: 'ativo' },
      { inicio: '16:20', fim: '18:00', estado: 'sem_dado' },
    ],
  },
  {
    nome: 'Trilha B',
    fonte: 'Sistema B',
    trechos: [
      { inicio: '08:00', fim: '09:00', estado: 'sem_dado' },
      { inicio: '09:00', fim: '11:30', estado: 'ativo' },
      { inicio: '11:30', fim: '12:00', estado: 'parado' },
      { inicio: '13:00', fim: '17:30', estado: 'ativo' },
    ],
  },
  { nome: 'Trilha C', fonte: 'Sistema C', indisponivel: true, trechos: [] },
]

export const ESCALA = { inicio: '08:00', fim: '18:00' }

export const ETAPAS_DO_PEDIDO: EtapaDoPedido[] = [
  { nome: 'Etapa 1', trabalhado: 45, espera: 120, voltas: 0, estado: 'ok' },
  { nome: 'Etapa 2', trabalhado: 180, espera: 600, voltas: 2, estado: 'ok' },
  { nome: 'Etapa 3', trabalhado: 90, espera: null, voltas: 0, estado: 'ok' },
  { nome: 'Etapa 4', trabalhado: null, espera: null, voltas: null, estado: 'ok' },
]

export const PESSOAS: PessoaComparada[] = [
  { id: 'demonstracao-a', nome: 'Pessoa A', valor: 86, posicao: 2, faixa: null },
  { id: 'demonstracao-b', nome: 'Pessoa B', valor: 74, posicao: null, faixa: 'terço do meio' },
  { id: 'demonstracao-c', nome: 'Pessoa C', valor: null, posicao: null, faixa: null },
  { id: 'demonstracao-d', nome: 'Pessoa D', valor: 91, posicao: 1, faixa: null },
]

export const EMPRESAS_DE_DEMONSTRACAO = [
  { id: 'empresa-a', nome: 'Empresa A' },
  { id: 'empresa-b', nome: 'Empresa B' },
]

export const PERIODOS_DE_DEMONSTRACAO = [
  { id: 'periodo-a', rotulo: 'Período A' },
  { id: 'periodo-b', rotulo: 'Período B' },
]
