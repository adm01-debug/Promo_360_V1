// A ligação da tela ao motor: com leitura, o cartão mostra o valor, a fonte e a hora no lugar da
// silhueta; sem leitura continua "aguardando implantação"; no modo de exemplo o motor nem é consultado.
import { readFileSync } from 'node:fs'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { ContextoDeExemplo } from '../exemplo/contexto'
import * as dadosDeExemplo from '../exemplo/dadosDeExemplo'
import { alertasAtivosAgora, formatoDaUnidade, itensDeAtencao, numeroNaTela } from './dadosReais'
import { validarFicha, type Ficha } from './fichas'
import { MoldeDePainel } from './MoldeDePainel'

const HORA = '2027-01-15T13:00:00Z'

// O banco de mentira: responde só à leitura dos números de entrada; as demais voltam vazias.
const rpc = vi.hoisted(() => vi.fn())
vi.mock('../dados/cliente', () => ({ supabase: { rpc } }))

const LINHA = {
  codigo: 'P07.E.01', nome: 'Número fictício', familia: null, na_entrada: true, unidade: 'pedidos', sentido: 'menor_melhor', valor: 12, n_amostra: null,
  periodo_tipo: 'mes', comparacao: null, meta: null, estado: 'com_dado', fonte: 'simulador', gerado_em: '2027-01-15T13:00:00Z', referencia_abrir: null,
}

function fichaDe(n: number): Ficha {
  const caminho = new URL(`../../docs/paineis/fichas/${String(n).padStart(2, '0')}.json`, `file://${process.cwd()}/src/paineis/`)
  return validarFicha(JSON.parse(readFileSync(caminho, 'utf8')))
}

function numero(troca: Partial<NumeroDoPainel> = {}): NumeroDoPainel {
  return {
    codigo: 'P07.E.01',
    nome: 'Número fictício',
    familia: null,
    naEntrada: true,
    unidade: 'pedidos',
    sentido: 'menor_melhor',
    valor: 12,
    nAmostra: null,
    periodoTipo: 'mes',
    comparacao: null,
    meta: null,
    estado: 'com_dado',
    fonte: 'simulador',
    geradoEm: HORA,
    referenciaAbrir: null,
    ...troca,
  }
}

afterEach(() => {
  cleanup()
  rpc.mockReset()
})

describe('numeroNaTela', () => {
  it('número com leitura vira valor, formato, fonte e hora', () => {
    expect(numeroNaTela(numero({ unidade: 'BRL', valor: 1500.5, referenciaAbrir: 'https://sistema.invalid/abrir' }))).toMatchObject({
      valor: 1500.5,
      formato: 'moeda',
      estado: 'ok',
      origem: { fonte: 'simulador', atualizadoEm: HORA, referenciaAbrir: 'https://sistema.invalid/abrir' },
      meta: 'sua-meta',
    })
  })

  it('sem leitura o estado diz por quê, e o valor nunca é zero', () => {
    expect(numeroNaTela(numero({ valor: null, estado: 'sem_dado' }))).toMatchObject({ valor: null, estado: 'sem-dado' })
    expect(numeroNaTela(numero({ valor: null, estado: 'aguardando_implantacao' }))).toMatchObject({ valor: null, estado: 'aguardando-implantacao' })
    expect(numeroNaTela(numero({ valor: null, estado: 'sem_permissao' }))).toMatchObject({ valor: null, estado: 'sem-permissao' })
  })

  it('comparação e meta só aparecem quando o banco calculou', () => {
    const comTudo = numeroNaTela(
      numero({
        comparacao: { estado: 'comparado', variacaoPct: -4.5, direcao: 'melhor' },
        meta: { estado: 'com_meta', alvo: 10, percentualDaMeta: 120 },
      }),
    )
    expect(comTudo.comparacao).toEqual({ valor: -4.5, rotulo: 'contra o período anterior', sentido: 'menor-melhor' })
    expect(comTudo.meta).toEqual({ alvo: 10, atingido: 120 })
    const formando = numeroNaTela(numero({ comparacao: { estado: 'historico_em_formacao', variacaoPct: null, direcao: null }, meta: { estado: 'sem_meta', alvo: null, percentualDaMeta: null } }))
    expect(formando.comparacao).toBeUndefined()
    expect(formando.meta).toBe('sua-meta')
  })

  it('unidades: reais, percentual, tempo (horas viram minutos) e dias úteis', () => {
    expect(formatoDaUnidade('BRL').formato).toBe('moeda')
    expect(formatoDaUnidade('R$').formato).toBe('moeda')
    expect(formatoDaUnidade('%').formato).toBe('percentual')
    // É a unidade do próprio catálogo.
    expect(formatoDaUnidade('pct').formato).toBe('percentual')
    expect(formatoDaUnidade('h')).toEqual({ formato: 'duracao', fator: 60 })
    expect(formatoDaUnidade('dias_uteis').formato).toBe('dias-uteis')
    expect(formatoDaUnidade(null).formato).toBe('inteiro')
    expect(numeroNaTela(numero({ unidade: 'h', valor: 2 })).valor).toBe(120)
  })
})

describe('lista de atenção e alertas ativos', () => {
  it('cada item leva a área de onde veio e a contagem da causa', () => {
    const [item] = itensDeAtencao([
      { id: 4, posicao: 1, titulo: 'Item fictício', painel: 7, quantidade: 3, desde: HORA, gravidade: 'critico', vistoEm: null, referenciaAbrir: null },
    ])
    expect(item).toMatchObject({ id: '4', titulo: 'Item fictício', detalhe: '3 ocorrências da mesma causa', gravidade: 'critica', desde: HORA })
    expect(item?.area).not.toBe('')
    expect(alertasAtivosAgora(1)).toBe('1 alerta ativo agora')
    expect(alertasAtivosAgora(2)).toBe('2 alertas ativos agora')
  })
})

describe('MoldeDePainel ligado ao motor', () => {
  const ficha = fichaDe(7)

  it('com leitura, o primeiro cartão mostra o valor e a fonte no lugar da silhueta; os demais seguem aguardando', async () => {
    rpc.mockImplementation((funcao: string) =>
      Promise.resolve({
        data: funcao === 'entrada' ? [LINHA, { ...LINHA, codigo: 'P07.E.02', valor: null, estado: 'aguardando_implantacao' }] : [],
        error: null,
      }),
    )
    const { container } = render(
      <MemoryRouter>
        <MoldeDePainel ficha={ficha} />
      </MemoryRouter>,
    )
    await waitFor(() => expect(container.querySelector('[data-valor]')?.textContent).toBe('12'))
    expect(container.querySelectorAll('[data-valor]')).toHaveLength(1)
    expect(container.querySelector('[data-origem="com-fonte"]')?.textContent).toContain('simulador')
    expect(screen.queryByText(/exemplo/i)).toBeNull()
  })

  it('no modo de exemplo o motor não é consultado: valor real e de exemplo não se misturam', async () => {
    rpc.mockResolvedValue({ data: [{ ...LINHA, valor: 999 }], error: null })
    render(
      <MemoryRouter>
        <ContextoDeExemplo.Provider value={{ permitido: true, ligado: true, exemplo: dadosDeExemplo }}>
          <MoldeDePainel ficha={ficha} />
        </ContextoDeExemplo.Provider>
      </MemoryRouter>,
    )
    await new Promise((resolver) => setTimeout(resolver, 20))
    expect(rpc).not.toHaveBeenCalled()
    expect(screen.queryByText('999')).toBeNull()
  })
})
