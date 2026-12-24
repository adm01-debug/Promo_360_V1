// Silêncio não é saúde: leitura que falha, dado velho e motor de alertas parado aparecem na tela.
import { readFileSync } from 'node:fs'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LIMITE_DO_DADO_EM_MINUTOS } from '../design/frescor'
import { numeroNaTela } from './dadosReais'
import { validarFicha, type Ficha } from './fichas'
import { MoldeDePainel } from './MoldeDePainel'

const rpc = vi.hoisted(() => vi.fn())
vi.mock('../dados/cliente', () => ({ supabase: { rpc } }))

/** 10:00 em São Paulo. */
const AGORA = new Date('2027-01-15T13:00:00Z')
const haMinutos = (minutos: number) => new Date(AGORA.getTime() - minutos * 60_000).toISOString()

function fichaDe(n: number): Ficha {
  const caminho = new URL(`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`, `file://${process.cwd()}/src/paineis/`)
  return validarFicha(JSON.parse(readFileSync(caminho, 'utf8')))
}

interface Banco {
  falhando: boolean
  geradoEm: string
  avaliadoEm: string
}
let banco: Banco

function responder(funcao: string, argumentos?: { p_painel?: number }) {
  if (banco.falhando) return Promise.resolve({ data: null, error: { code: '500' } })
  const painel = argumentos?.p_painel ?? 1
  const codigo = `P${String(painel).padStart(2, '0')}.E.01`
  const dados: Record<string, unknown[]> = {
    entrada: [
      {
        codigo, nome: 'Número fictício', familia: null, na_entrada: true, unidade: 'pedidos', sentido: 'menor_melhor', valor: 12, n_amostra: null,
        periodo_tipo: 'mes', comparacao: null, meta: null, estado: 'com_dado', fonte: 'simulador', gerado_em: banco.geradoEm, referencia_abrir: null,
      },
    ],
    semaforo: [
      { painel: 7, empresa: 'todas', cor: 'verde', motivo: '', numero_chave: 'x', valor: 1, meta: 1, desde: AGORA.toISOString(), fonte: 'simulador', atualizado_em: AGORA.toISOString() },
    ],
    situacao_do_motor: [{ avaliado_em: banco.avaliadoEm, recalculado_em: banco.avaliadoEm, fontes_ligadas: 1, regras_liberadas: 1, regras_em_silencio: 0 }],
  }
  return Promise.resolve({ data: dados[funcao] ?? [], error: null })
}

async function abrir(n: number) {
  const tela = render(
    <MemoryRouter>
      <MoldeDePainel ficha={fichaDe(n)} />
    </MemoryRouter>,
  )
  await act(() => vi.advanceTimersByTimeAsync(0))
  return tela
}
const passar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

const cartao = (container: HTMLElement) => container.querySelector<HTMLElement>('article[data-cartao-numero]')!
const bloco = (nome: string) => screen.getByRole('region', { name: nome })
const atencao = () => bloco('Precisa da sua atenção')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(AGORA)
  banco = { falhando: false, geradoEm: haMinutos(1), avaliadoEm: haMinutos(1) }
  rpc.mockImplementation(responder)
})

afterEach(() => {
  cleanup()
  rpc.mockReset()
  vi.useRealTimers()
})

describe('leitura que falha', () => {
  it('releitura que falha marca o número, a atenção e o semáforo com a hora da última leitura boa', async () => {
    const { container } = await abrir(1)
    expect(cartao(container).textContent).not.toContain('não atualizado')
    banco.falhando = true
    await passar(60_000)
    expect(cartao(container).querySelector('[data-valor]')?.textContent).toBe('12')
    expect(cartao(container).textContent).toContain('não atualizado · última leitura 10:00')
    expect(atencao().textContent).toContain('não atualizado · última leitura 10:00')
    expect(within(atencao()).queryByText(/nada pede/)).toBeNull()
    expect(bloco('Como está cada área').textContent).toContain('não atualizado · última leitura 10:00')
  })

  it('primeira leitura que falha é erro, nunca "aguardando implantação"', async () => {
    banco.falhando = true
    const { container } = await abrir(1)
    for (const regiao of [cartao(container), atencao(), bloco('Como está cada área')]) {
      expect(regiao.textContent).toContain('não foi possível carregar')
      expect(regiao.textContent).not.toContain('aguardando implantação')
    }
  })

  it('alertas do painel: falha na primeira leitura não vira "nenhum está ativo"', async () => {
    banco.falhando = true
    const { container } = await abrir(7)
    const alertas = container.querySelector('[data-alertas-do-painel]')!
    expect(alertas.textContent).toContain('não foi possível carregar')
    expect(alertas.textContent).not.toContain('nenhum está ativo')
  })
})

describe('dado desatualizado', () => {
  it('número do período aberto com mais de 15 minutos ganha a marca; dentro do limite, não', async () => {
    banco.geradoEm = haMinutos(14)
    const { container } = await abrir(7)
    expect(cartao(container).textContent).not.toContain('desatualizado')
    await passar(120_000)
    expect(cartao(container).textContent).toContain('desatualizado')
  })
})

describe('limite do dado', () => {
  const numero = { codigo: 'P07.E.01', nome: 'x', familia: null, naEntrada: true, unidade: null, sentido: null, valor: 1, nAmostra: null, comparacao: null, meta: null, estado: 'com_dado' as const, fonte: 'simulador', geradoEm: AGORA.toISOString(), referenciaAbrir: null }

  it('período encerrado não envelhece; a foto de "agora" envelhece mesmo com o mês anterior escolhido', () => {
    const encerrado = { periodoEncerrado: true }
    expect(numeroNaTela({ ...numero, periodoTipo: 'mes' }, encerrado).origem?.limiteEmMinutos).toBeUndefined()
    expect(numeroNaTela({ ...numero, periodoTipo: 'agora' }, encerrado).origem?.limiteEmMinutos).toBe(15)
  })

  it('é o mesmo prazo com que o banco dá uma fonte como muda', () => {
    const sql = readFileSync('supabase/migrations/20261223201100_ingestao_saude.sql', 'utf8')
    expect(sql).toContain(`('ingestao.fonte_muda_apos_min', '${LIMITE_DO_DADO_EM_MINUTOS}'::jsonb`)
  })
})

describe('motor de alertas parado', () => {
  it('avaliação antiga não vira "nada pede a sua atenção"', async () => {
    banco.avaliadoEm = haMinutos(30)
    await abrir(1)
    expect(atencao().textContent).toContain('alertas sem avaliação desde 15/01/2027 09:30')
    expect(within(atencao()).queryByText(/nada pede/)).toBeNull()
  })

  it('o painel da área também avisa', async () => {
    banco.avaliadoEm = haMinutos(30)
    const { container } = await abrir(7)
    const alertas = container.querySelector('[data-alertas-do-painel]')!
    expect(alertas.textContent).toContain('alertas sem avaliação desde 15/01/2027 09:30')
    expect(alertas.textContent).not.toContain('nenhum está ativo')
  })

  it('avaliação de 1 minuto atrás segue dizendo que nada pede atenção', async () => {
    await abrir(1)
    expect(atencao().textContent).toContain('nada pede a sua atenção agora')
  })
})
