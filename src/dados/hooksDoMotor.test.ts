// Os seis estados de cada hook do motor (carregando, erro, sem permissão, sem dado, aguardando
// implantação e histórico em formação), mais o "pronto", a releitura de 60 s e o canal crítico.
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { abrirCanalCritico, aoSinalCritico, sinalizarCritico, type ClienteDoCanal } from './canalCritico'
import { FalhaDeLeitura, type SituacaoDoMotor } from './leituraDoMotor'
import { useAlertas, type AlertaAberto, type AlertasDoPainel } from './useAlertas'
import { PERIODO_DO_MOTOR } from './useRecorte'
import { useAtencao, type ItemPrecisaDeAtencao, type ListaDeAtencao } from './useAtencao'
import { useEntrada } from './useEntrada'
import { numerosDe, recorteParaOBanco, useIndicadores, type EstadoDoNumero, type NumeroDoPainel } from './useIndicadores'
import { corDoPainel, useSemaforo, type CorDaArea, type CorDoPainel, type SemaforoDasAreas } from './useSemaforo'

const RECORTE = { empresa: 'todas', periodo: 'este-mes', setor: null, pessoa: null }
const HORA = '2027-01-15T13:00:00Z'

function numero(codigo: string, estado: EstadoDoNumero, valor: number | null = null): NumeroDoPainel {
  return {
    codigo,
    nome: `Número ${codigo}`,
    familia: null,
    naEntrada: true,
    unidade: 'pedidos',
    sentido: 'maior_melhor',
    valor,
    nAmostra: null,
    periodoTipo: valor === null ? null : 'mes',
    comparacao: null,
    meta: null,
    estado,
    fonte: 'simulador',
    geradoEm: HORA,
    referenciaAbrir: null,
  }
}

const motor = (troca: Partial<SituacaoDoMotor> = {}): SituacaoDoMotor => ({
  avaliadoEm: HORA,
  recalculadoEm: HORA,
  fontesLigadas: 1,
  regrasLiberadas: 1,
  regrasEmSilencio: 0,
  ...troca,
})

const alerta = (troca: Partial<AlertaAberto> = {}): AlertaAberto => ({
  id: 1,
  regra: 'A-P07-G0-01',
  nome: 'Alerta fictício',
  gravidade: 'critico',
  emSilencio: false,
  nivel: 'empresa',
  setor: null,
  abertaEm: HORA,
  olhadoEm: null,
  valorObservado: 9,
  limiteUsado: 5,
  segundoSinal: null,
  desfecho: null,
  fonte: 'simulador',
  atualizadaEm: HORA,
  referenciaAbrir: null,
  ...troca,
})

const item = (troca: Partial<ItemPrecisaDeAtencao> = {}): ItemPrecisaDeAtencao => ({
  id: 1,
  posicao: 1,
  titulo: 'Item fictício',
  painel: 7,
  quantidade: 1,
  desde: HORA,
  gravidade: 'critico',
  vistoEm: null,
  referenciaAbrir: null,
  ...troca,
})

const cor = (painel: number, valor: CorDaArea, motivo = 'número-chave dentro da meta'): CorDoPainel => ({
  painel,
  empresa: 'todas',
  cor: valor,
  motivo,
  numeroChave: 'P01.F5.I07',
  valor: null,
  meta: null,
  desde: HORA,
  fonte: 'promo360',
  atualizadoEm: HORA,
})

const nunca = <T,>() => new Promise<T>(() => {})
const semPermissao = () => Promise.reject(new FalhaDeLeitura('recusado (42501)', 'sem-permissao'))
const falha = () => Promise.reject(new Error('falhou'))
const semCanal = () => () => {}

afterEach(() => {
  vi.useRealTimers()
})

describe.each([
  ['useIndicadores', (ler: () => Promise<NumeroDoPainel[]>, podeVer = true) => renderHook(() => useIndicadores(7, podeVer, RECORTE, ler))],
  ['useEntrada', (ler: () => Promise<NumeroDoPainel[]>, podeVer = true) => renderHook(() => useEntrada(7, podeVer, RECORTE, ler))],
] as const)('%s', (_nome, montar) => {
  it('carregando: enquanto a primeira leitura não volta', () => {
    const { result } = montar(vi.fn(() => nunca<NumeroDoPainel[]>()))
    expect(result.current.situacao).toBe('carregando')
    expect(result.current.dados).toEqual([])
  })

  it('erro: a leitura falhou', async () => {
    const { result } = montar(vi.fn(falha))
    await waitFor(() => expect(result.current.situacao).toBe('erro'))
  })

  it('sem permissão: quem não vê o painel não consulta nada; e o banco recusar (42501) também é sem permissão', async () => {
    const ler = vi.fn(() => Promise.resolve([numero('P07.E.01', 'com_dado', 12)]))
    const fechado = montar(ler, false)
    expect(fechado.result.current.situacao).toBe('sem_permissao')
    expect(ler).not.toHaveBeenCalled()
    const recusado = montar(vi.fn(semPermissao))
    await waitFor(() => expect(recusado.result.current.situacao).toBe('sem_permissao'))
    expect(recusado.result.current.dados).toEqual([])
  })

  it('sem dado: fonte ligada e nenhuma leitura', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve([numero('P07.E.01', 'sem_dado'), numero('P07.E.02', 'aguardando_implantacao')])))
    await waitFor(() => expect(result.current.situacao).toBe('sem_dado'))
    expect(result.current.dados.every((n) => n.valor === null)).toBe(true)
  })

  it('aguardando implantação: nenhuma fonte do painel está ligada', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve([numero('P07.E.01', 'aguardando_implantacao'), numero('P07.E.02', 'aguardando_implantacao')])))
    await waitFor(() => expect(result.current.situacao).toBe('aguardando_implantacao'))
  })

  it('histórico em formação: há leitura, ainda sem amostra', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve([numero('P07.E.01', 'historico_em_formacao', 3), numero('P07.E.02', 'sem_dado')])))
    await waitFor(() => expect(result.current.situacao).toBe('historico_em_formacao'))
  })

  it('pronto: basta um número com valor; cada item leva fonte e hora para o selo', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve([numero('P07.E.01', 'com_dado', 12), numero('P07.E.02', 'sem_dado')])))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(result.current.dados[0]).toMatchObject({ valor: 12, fonte: 'simulador', geradoEm: HORA })
    expect(result.current.lidoEm).toBeInstanceOf(Date)
  })
})

describe('useIndicadores: recorte e conversão', () => {
  it('os seis períodos da tela vão ao banco com a palavra do motor', async () => {
    for (const [naTela, noMotor] of Object.entries(PERIODO_DO_MOTOR)) {
      const ler = vi.fn(() => Promise.resolve([numero('P07.E.01', 'com_dado', 12)]))
      const { result, unmount } = renderHook(() => useIndicadores(7, true, { ...RECORTE, periodo: naTela }, ler))
      await waitFor(() => expect(result.current.situacao).toBe('pronto'))
      expect(ler).toHaveBeenCalledWith(7, { empresa: 'todas', setor: null, pessoa: null, filtros: {} }, noMotor)
      unmount()
    }
  })

  it('os filtros vão na leitura do detalhe e na da entrada', async () => {
    const recorte = { ...RECORTE, empresa: 'e1', setor: 's1', filtros: { cliente: 'c1' } }
    for (const hook of [useIndicadores, useEntrada]) {
      const ler = vi.fn(() => Promise.resolve([numero('P07.E.01', 'sem_dado')]))
      const { result, unmount } = renderHook(() => hook(7, true, recorte, ler))
      await waitFor(() => expect(result.current.situacao).toBe('sem_dado'))
      expect(ler).toHaveBeenCalledWith(7, { empresa: 'e1', setor: 's1', pessoa: null, filtros: { cliente: 'c1' } }, 'este_mes')
      unmount()
    }
    expect(recorteParaOBanco(recorte)).toEqual({ empresa: 'e1', setor: 's1', cliente: 'c1' })
  })

  it('recorte novo com o mesmo conteúdo não relê', async () => {
    const ler = vi.fn(() => Promise.resolve([numero('P07.E.01', 'com_dado', 12)]))
    const { result, rerender } = renderHook(() => useIndicadores(7, true, { ...RECORTE, filtros: { cliente: 'c1' } }, ler))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    rerender()
    expect(ler).toHaveBeenCalledTimes(1)
  })

  it('"restrito" é sem permissão: nenhum valor passa', () => {
    const linha = {
      codigo: 'P01.E.01', nome: 'x', familia: null, na_entrada: true, unidade: null, sentido: null, valor: 9, n_amostra: null,
      periodo_tipo: null, comparacao: null, meta: null, estado: 'restrito', fonte: 'finance', gerado_em: HORA, referencia_abrir: null,
    }
    expect(numerosDe([linha])).toMatchObject([{ estado: 'sem_permissao', valor: null }])
  })

  it('ausência nunca vira zero: linha sem valor sai com valor nulo, mesmo que o banco diga com_dado', () => {
    const linha = {
      codigo: 'P07.E.01', nome: 'x', familia: null, na_entrada: true, unidade: null, sentido: 'maior_melhor', valor: null, n_amostra: null,
      periodo_tipo: null, comparacao: { estado: 'comparado', variacao_pct: 4.5, direcao: 'melhor' }, meta: { estado: 'sem_meta' },
      estado: 'com_dado', fonte: 'simulador', gerado_em: HORA, referencia_abrir: null,
    }
    const [convertida] = numerosDe([linha])
    expect(convertida).toMatchObject({ valor: null, estado: 'sem_dado', comparacao: { estado: 'comparado', variacaoPct: 4.5, direcao: 'melhor' }, meta: { estado: 'sem_meta', alvo: null } })
    expect(numerosDe([{ ...linha, estado: 'inventado' }])).toEqual([])
  })

  it('relê a cada 60 s e, se a releitura falha, mantém os números com a marca de erro', async () => {
    vi.useFakeTimers()
    const ler = vi.fn<() => Promise<NumeroDoPainel[]>>().mockResolvedValueOnce([numero('P07.E.01', 'com_dado', 12)]).mockRejectedValueOnce(new Error('falhou'))
    const { result } = renderHook(() => useIndicadores(7, true, RECORTE, ler, 60_000))
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(result.current.situacao).toBe('pronto')
    await act(() => vi.advanceTimersByTimeAsync(60_000))
    expect(ler).toHaveBeenCalledTimes(2)
    expect(result.current.situacao).toBe('erro')
    expect(result.current.dados).toHaveLength(1)
  })
})

describe('useAlertas', () => {
  const montar = (ler: () => Promise<AlertasDoPainel>, podeVer = true) => renderHook(() => useAlertas(7, podeVer, ler, undefined, semCanal))

  it('carregando, erro e sem permissão', async () => {
    expect(montar(vi.fn(() => nunca<AlertasDoPainel>())).result.current.situacao).toBe('carregando')
    const comErro = montar(vi.fn(falha))
    await waitFor(() => expect(comErro.result.current.situacao).toBe('erro'))
    const ler = vi.fn(() => Promise.resolve({ alertas: [alerta()], motor: motor() }))
    expect(montar(ler, false).result.current.situacao).toBe('sem_permissao')
    expect(ler).not.toHaveBeenCalled()
    const recusado = montar(vi.fn(semPermissao))
    await waitFor(() => expect(recusado.result.current.situacao).toBe('sem_permissao'))
  })

  it('sem dado: há fonte ligada, mas os alertas ainda não foram avaliados', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve({ alertas: [], motor: motor({ avaliadoEm: null }) })))
    await waitFor(() => expect(result.current.situacao).toBe('sem_dado'))
  })

  it('aguardando implantação: nenhuma fonte ligada (lista vazia não é "tudo certo")', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve({ alertas: [], motor: motor({ fontesLigadas: 0 }) })))
    await waitFor(() => expect(result.current.situacao).toBe('aguardando_implantacao'))
  })

  it('histórico em formação: só há alerta em fase de silêncio', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve({ alertas: [alerta({ emSilencio: true })], motor: motor({ regrasLiberadas: 0, regrasEmSilencio: 4 }) })))
    await waitFor(() => expect(result.current.situacao).toBe('historico_em_formacao'))
  })

  it('pronto: alerta ativo, com fonte e hora', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve({ alertas: [alerta()], motor: motor() })))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(result.current.dados.alertas[0]).toMatchObject({ fonte: 'simulador', atualizadaEm: HORA })
  })
})

describe('useAtencao', () => {
  const montar = (ler: () => Promise<ListaDeAtencao>, podeVer = true) => renderHook(() => useAtencao(podeVer, ler, undefined, semCanal))

  it('carregando, erro e sem permissão', async () => {
    expect(montar(vi.fn(() => nunca<ListaDeAtencao>())).result.current.situacao).toBe('carregando')
    const comErro = montar(vi.fn(falha))
    await waitFor(() => expect(comErro.result.current.situacao).toBe('erro'))
    const ler = vi.fn(() => Promise.resolve({ itens: [item()], mais: 0, motor: motor() }))
    expect(montar(ler, false).result.current.situacao).toBe('sem_permissao')
    expect(ler).not.toHaveBeenCalled()
    const recusado = montar(vi.fn(semPermissao))
    await waitFor(() => expect(recusado.result.current.situacao).toBe('sem_permissao'))
  })

  it('sem dado, aguardando implantação e histórico em formação', async () => {
    const semAvaliacao = montar(vi.fn(() => Promise.resolve({ itens: [], mais: 0, motor: motor({ avaliadoEm: null }) })))
    await waitFor(() => expect(semAvaliacao.result.current.situacao).toBe('sem_dado'))
    const semFonte = montar(vi.fn(() => Promise.resolve({ itens: [], mais: 0, motor: motor({ fontesLigadas: 0 }) })))
    await waitFor(() => expect(semFonte.result.current.situacao).toBe('aguardando_implantacao'))
    const emSilencio = montar(vi.fn(() => Promise.resolve({ itens: [], mais: 0, motor: motor({ regrasLiberadas: 0, regrasEmSilencio: 4 }) })))
    await waitFor(() => expect(emSilencio.result.current.situacao).toBe('historico_em_formacao'))
  })

  it('pronto: itens e o "mais N"; lista vazia só é pronta com o motor avaliando e regra que avisa', async () => {
    const comItens = montar(vi.fn(() => Promise.resolve({ itens: [item()], mais: 2, motor: motor() })))
    await waitFor(() => expect(comItens.result.current.situacao).toBe('pronto'))
    expect(comItens.result.current.dados.mais).toBe(2)
    const vazia = montar(vi.fn(() => Promise.resolve({ itens: [], mais: 0, motor: motor() })))
    await waitFor(() => expect(vazia.result.current.situacao).toBe('pronto'))
  })
})

describe('useSemaforo', () => {
  const montar = (ler: () => Promise<SemaforoDasAreas>, podeVer = true) => renderHook(() => useSemaforo(podeVer, ler))

  it('carregando, erro e sem permissão', async () => {
    expect(montar(vi.fn(() => nunca<SemaforoDasAreas>())).result.current.situacao).toBe('carregando')
    const comErro = montar(vi.fn(falha))
    await waitFor(() => expect(comErro.result.current.situacao).toBe('erro'))
    const ler = vi.fn(() => Promise.resolve({ cores: [cor(7, 'verde')], motor: motor() }))
    expect(montar(ler, false).result.current.situacao).toBe('sem_permissao')
    expect(ler).not.toHaveBeenCalled()
  })

  it('sem dado, aguardando implantação e histórico em formação: tudo cinza nunca é "pronto"', async () => {
    const cinza = montar(vi.fn(() => Promise.resolve({ cores: [cor(7, 'cinza', 'sem meta cadastrada')], motor: motor() })))
    await waitFor(() => expect(cinza.result.current.situacao).toBe('sem_dado'))
    const semFonte = montar(vi.fn(() => Promise.resolve({ cores: [cor(7, 'cinza', 'sem dado')], motor: motor({ fontesLigadas: 0 }) })))
    await waitFor(() => expect(semFonte.result.current.situacao).toBe('aguardando_implantacao'))
    const formando = montar(vi.fn(() => Promise.resolve({ cores: [cor(7, 'cinza', 'histórico em formação')], motor: motor() })))
    await waitFor(() => expect(formando.result.current.situacao).toBe('historico_em_formacao'))
  })

  it('pronto: alguma área com cor; painel sem linha não ganha cor', async () => {
    const { result } = montar(vi.fn(() => Promise.resolve({ cores: [cor(7, 'vermelho', 'número-chave além da tolerância')], motor: motor() })))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(corDoPainel(result.current.dados.cores, 7)?.cor).toBe('vermelho')
    expect(corDoPainel(result.current.dados.cores, 8)).toBeUndefined()
  })
})

describe('canal crítico', () => {
  it('o sinal só faz reler useAlertas (do painel do sinal) e useAtencao; useIndicadores não escuta', async () => {
    const lerAlertas = vi.fn(() => Promise.resolve({ alertas: [], motor: motor() }))
    const lerAtencao = vi.fn(() => Promise.resolve({ itens: [], mais: 0, motor: motor() }))
    const lerIndicadores = vi.fn(() => Promise.resolve([numero('P07.E.01', 'com_dado', 12)]))
    const escutar: typeof aoSinalCritico = (ouvinte) => aoSinalCritico(ouvinte, semCanal)
    const alertas = renderHook(() => useAlertas(7, true, lerAlertas, undefined, escutar))
    const atencao = renderHook(() => useAtencao(true, lerAtencao, undefined, escutar))
    const indicadores = renderHook(() => useIndicadores(7, true, RECORTE, lerIndicadores))
    await waitFor(() => expect(alertas.result.current.situacao).toBe('pronto'))
    await waitFor(() => expect(atencao.result.current.situacao).toBe('pronto'))
    await waitFor(() => expect(indicadores.result.current.situacao).toBe('pronto'))

    act(() => sinalizarCritico(7))
    await waitFor(() => expect(lerAlertas).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(lerAtencao).toHaveBeenCalledTimes(2))
    act(() => sinalizarCritico(3))
    await waitFor(() => expect(lerAtencao).toHaveBeenCalledTimes(3))
    expect(lerAlertas).toHaveBeenCalledTimes(2)
    expect(lerIndicadores).toHaveBeenCalledTimes(1)
    alertas.unmount()
    atencao.unmount()
    indicadores.unmount()
  })

  it('queda do canal não interrompe a atualização de 60 s', async () => {
    vi.useFakeTimers()
    const ler = vi.fn(() => Promise.resolve({ alertas: [], motor: motor() }))
    const clienteQueCai = {
      channel: () => {
        throw new Error('canal fora do ar')
      },
      removeChannel: () => undefined,
    } as unknown as ClienteDoCanal
    const escutar: typeof aoSinalCritico = (ouvinte) => aoSinalCritico(ouvinte, () => abrirCanalCritico(clienteQueCai))
    const { result, unmount } = renderHook(() => useAlertas(7, true, ler, 60_000, escutar))
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(result.current.situacao).toBe('pronto')
    await act(() => vi.advanceTimersByTimeAsync(120_000))
    expect(ler).toHaveBeenCalledTimes(3)
    unmount()
  })

  it('o canal assina só a inserção em alerta.sinal_critico e fecha ao sair o último ouvinte', () => {
    const filtros: unknown[] = []
    let receber: ((carga: { new?: unknown }) => void) | null = null
    const removidos: unknown[] = []
    const canal = {
      on: (_tipo: string, filtro: unknown, aoReceber: (carga: { new?: unknown }) => void) => {
        filtros.push(filtro)
        receber = aoReceber
        return canal
      },
      subscribe: () => canal,
    }
    const cliente = { channel: () => canal, removeChannel: (c: unknown) => removidos.push(c) } as unknown as ClienteDoCanal
    const recebidos: (number | null)[] = []
    const parar = aoSinalCritico((painel) => recebidos.push(painel), () => abrirCanalCritico(cliente))
    expect(filtros).toEqual([{ event: 'INSERT', schema: 'alerta', table: 'sinal_critico' }])
    ;(receber as unknown as (carga: { new?: unknown }) => void)({ new: { id: 1, ocorrencia: 9, painel: 7 } })
    expect(recebidos).toEqual([7])
    parar()
    expect(removidos).toHaveLength(1)
  })
})
