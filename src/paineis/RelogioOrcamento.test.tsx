import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { porCodigo } from './dadosReais'
import { RelogioOrcamento } from './RelogioOrcamento'
import { TRECHOS_DO_ORCAMENTO } from './trechosDoOrcamento'

afterEach(cleanup)

const numero = (codigo: string, valor: number | null): NumeroDoPainel => ({
  codigo, nome: codigo, familia: 'F2', naEntrada: false, unidade: 'h', sentido: 'menor_melhor', valor, nAmostra: null, periodoTipo: 'mes',
  comparacao: null, meta: null, estado: valor === null ? 'sem_permissao' : 'com_dado', fonte: 'champions', geradoEm: new Date().toISOString(), referenciaAbrir: null,
})
const trecho = (codigo: string) => document.querySelector<HTMLElement>(`[data-trecho="${codigo}"]`)!.textContent!.replace(/\s/g, ' ')

describe('relógio do orçamento', () => {
  it('L8 - mostra os quatro trechos na ordem, cada um com o seu número e origem', () => {
    render(<RelogioOrcamento numeros={porCodigo([numero('P02.F2.I01', 6), numero('P02.F2.I03', null)])} leitura={{}} estado="aguardando-implantacao" />)
    expect([...document.querySelectorAll('[data-trecho]')].map((e) => e.getAttribute('data-trecho'))).toEqual(TRECHOS_DO_ORCAMENTO.map(([c]) => c))
    expect(trecho('P02.F2.I01')).toContain('6 h')
    expect(trecho('P02.F2.I01')).toContain('champions')
    // Sem número: diz por quê, e nunca zero.
    expect(trecho('P02.F2.I02')).toContain('aguardando implantação')
    expect(trecho('P02.F2.I03')).toContain('você não tem acesso')
    expect(trecho('P02.F2.I02')).not.toMatch(/\b0\b/)
  })
})
