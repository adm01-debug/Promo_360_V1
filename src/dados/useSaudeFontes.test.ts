import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { origemDaFonte, situacaoDasFontes, ultimaColeta, useSaudeFontes, type EstadoDaFonte, type SaudeDaFonte } from './useSaudeFontes'

function fonte(codigo: string, estado: EstadoDaFonte, troca: Partial<SaudeDaFonte> = {}): SaudeDaFonte {
  return {
    fonte: codigo,
    nome: `Sistema ${codigo}`,
    estagio: estado === 'aguardando_implantacao' ? 'aguardando_implantacao' : 'em_implantacao',
    critica: false,
    estado,
    ultimoSinalDeVida: null,
    ultimoMovimento: null,
    ultimaColetaOk: null,
    ultimoDadoEm: null,
    falhasSeguidas: 0,
    idadeDoDadoS: null,
    idadeMedianaDoDiaS: null,
    idadePiorDoDiaS: null,
    desvioDeRelogioS: null,
    rotinaParada: false,
    atualizadoEm: '2027-01-15T13:00:00Z',
    ...troca,
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('useSaudeFontes', () => {
  it('carregando: enquanto a primeira leitura não volta', () => {
    const ler = vi.fn(() => new Promise<SaudeDaFonte[]>(() => {}))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    expect(result.current.situacao).toBe('carregando')
    expect(result.current.fontes).toEqual([])
  })

  it('erro: a leitura falhou', async () => {
    const ler = vi.fn(() => Promise.reject(new Error('falhou')))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    await waitFor(() => expect(result.current.situacao).toBe('erro'))
    expect(result.current.fontes).toEqual([])
  })

  it('sem permissão: quem não vê o painel 13 não consulta nada', () => {
    const ler = vi.fn(() => Promise.resolve([fonte('fast', 'viva_com_movimento')]))
    const { result } = renderHook(() => useSaudeFontes(false, ler))
    expect(result.current.situacao).toBe('sem_permissao')
    expect(result.current.fontes).toEqual([])
    expect(ler).not.toHaveBeenCalled()
  })

  it('sem dado: a leitura voltou vazia', async () => {
    const ler = vi.fn(() => Promise.resolve([]))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    await waitFor(() => expect(result.current.situacao).toBe('sem_dado'))
  })

  it('aguardando implantação: há fontes, nenhuma ligada', async () => {
    const ler = vi.fn(() => Promise.resolve([fonte('fast', 'aguardando_implantacao'), fonte('dp', 'aguardando_implantacao')]))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    await waitFor(() => expect(result.current.situacao).toBe('aguardando_implantacao'))
    expect(result.current.fontes).toHaveLength(2)
  })

  it('pronto: pelo menos uma fonte ligada, com a hora da leitura', async () => {
    const ler = vi.fn(() => Promise.resolve([fonte('fast', 'viva_sem_movimento'), fonte('dp', 'aguardando_implantacao')]))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    expect(result.current.lidoEm).toBeInstanceOf(Date)
  })

  it('relê a cada 60 s; releitura com falha mantém as fontes e marca erro', async () => {
    vi.useFakeTimers()
    const ler = vi
      .fn<() => Promise<SaudeDaFonte[]>>()
      .mockResolvedValueOnce([fonte('fast', 'viva_com_movimento')])
      .mockRejectedValueOnce(new Error('falhou'))
      .mockResolvedValue([fonte('fast', 'muda')])
    const { result, unmount } = renderHook(() => useSaudeFontes(true, ler))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current.situacao).toBe('pronto')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(ler).toHaveBeenCalledTimes(2)
    expect(result.current.situacao).toBe('erro')
    expect(result.current.fontes[0]?.estado).toBe('viva_com_movimento')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })
    expect(result.current.fontes[0]?.estado).toBe('muda')
    unmount()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(180_000)
    })
    expect(ler).toHaveBeenCalledTimes(3)
  })

  it('recarregar lê de novo na hora', async () => {
    const ler = vi.fn(() => Promise.resolve([fonte('fast', 'viva_com_movimento')]))
    const { result } = renderHook(() => useSaudeFontes(true, ler))
    await waitFor(() => expect(result.current.situacao).toBe('pronto'))
    act(() => result.current.recarregar())
    await waitFor(() => expect(ler).toHaveBeenCalledTimes(2))
  })
})

describe('apoio do selo de origem', () => {
  const fontes = [
    fonte('fast', 'viva_com_movimento', { ultimoDadoEm: '2027-01-15T12:59:30Z' }),
    fonte('dp', 'aguardando_implantacao'),
    fonte('loggi', 'muda', { ultimoDadoEm: '2027-01-15T12:00:00Z' }),
  ]

  it('fonte ligada: nome e hora do dado', () => {
    expect(origemDaFonte(fontes, 'fast')).toEqual({ fonte: 'Sistema fast', atualizadoEm: '2027-01-15T12:59:30Z' })
  })

  it('fonte muda continua mostrando a hora do último dado (o selo marca como desatualizado)', () => {
    expect(origemDaFonte(fontes, 'loggi').atualizadoEm).toBe('2027-01-15T12:00:00Z')
  })

  it('fonte não ligada ou desconhecida: sem fonte e sem hora, nunca hora inventada', () => {
    expect(origemDaFonte(fontes, 'dp')).toEqual({ fonte: null, atualizadoEm: null })
    expect(origemDaFonte(fontes, 'nao-existe')).toEqual({ fonte: null, atualizadoEm: null })
  })

  it('situacaoDasFontes separa vazio, tudo desligado e alguma ligada', () => {
    expect(situacaoDasFontes([])).toBe('sem_dado')
    expect(situacaoDasFontes([fontes[1] as SaudeDaFonte])).toBe('aguardando_implantacao')
    expect(situacaoDasFontes(fontes)).toBe('pronto')
  })
})

describe('ultimaColeta', () => {
  it('sem fontes ou sem dado válido devolve null', () => {
    expect(ultimaColeta([])).toBeNull()
    expect(
      ultimaColeta([
        fonte('fast', 'aguardando_implantacao', { ultimoDadoEm: '2027-01-15T12:59:30Z' }),
        fonte('dp', 'viva_com_movimento', { ultimoDadoEm: null }),
        fonte('loggi', 'muda', { ultimoDadoEm: 'nao é data' }),
      ]),
    ).toBeNull()
  })

  it('devolve a coleta mais recente entre as fontes ligadas, no formato original', () => {
    expect(
      ultimaColeta([
        fonte('fast', 'viva_com_movimento', { ultimoDadoEm: '2027-01-15T12:59:30Z' }),
        fonte('loggi', 'muda', { ultimoDadoEm: '2027-01-15T12:00:00Z' }),
        fonte('dp', 'aguardando_implantacao', { ultimoDadoEm: '2027-01-16T00:00:00Z' }),
      ]),
    ).toBe('2027-01-15T12:59:30Z')
    expect(ultimaColeta([fonte('champions', 'viva_sem_movimento', { ultimoDadoEm: '2026-12-31 16:04:10+00' })])).toBe(
      '2026-12-31 16:04:10+00',
    )
  })
})
