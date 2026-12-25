import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import type { MetaDoOkr } from '../dados/useMetasOkr'
import { validarFicha, PAINEIS } from './fichas'
import { atingimento, comMetaDoOkr } from './metasDoOkr'
import { objetivosDaFicha } from './okrs'
import { OkrsDoPainel } from './OkrsDoPainel'
import type { NumeroNaTela } from './dadosReais'

const brutas = import.meta.glob<unknown>('../../docs/paineis/fichas/*.json', { eager: true, import: 'default' })
const fichas = Object.values(brutas).map(validarFicha)

const conversao: MetaDoOkr = {
  trecho: 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)',
  meta: 30,
  unidade: '%',
  sentido: 'maior_melhor',
  indicadorCodigo: 'P02.E.03',
}
const numero: NumeroNaTela = { valor: 24, formato: 'percentual', estado: 'ok', meta: 'sua-meta' }

describe('OKRs das fichas', () => {
  afterEach(cleanup)

  it('os 13 painéis têm lista, 109 linhas ao todo, e nenhum texto se perde no corte', () => {
    expect(fichas).toHaveLength(PAINEIS.length)
    expect(fichas.reduce((soma, f) => soma + (f.okrs?.length ?? 0), 0)).toBe(109)
    for (const ficha of fichas) {
      const linhas = ficha.okrs ?? []
      const objetivos = objetivosDaFicha(linhas)
      expect(objetivos.length).toBeGreaterThan(0)
      for (const { objetivo, resultados } of objetivos) {
        expect(resultados.length, `${ficha.n}: ${objetivo}`).toBeGreaterThan(0)
        for (const resultado of resultados) expect(linhas.some((l) => l.includes(resultado))).toBe(true)
      }
    }
  })

  it('não corta dentro de parênteses e junta as linhas do mesmo objetivo', () => {
    expect(objetivosDaFicha(['A — um (x; y); dois.', 'A — três.'])).toEqual([{ objetivo: 'A', resultados: ['um (x; y)', 'dois', 'três'] }])
  })

  it('percentual só com meta e valor da mesma unidade; "menos é melhor" não vira percentual no cartão', () => {
    expect(atingimento(conversao, numero)).toMatchObject({ percentual: 80, dentro: false })
    expect(atingimento(conversao, null).percentual).toBeNull()
    expect(atingimento(conversao, { ...numero, formato: 'inteiro' }).percentual).toBeNull()
    expect(comMetaDoOkr(numero, 'P02.E.03', [conversao]).meta).toEqual({ alvo: 30, atingido: 80 })
    const prazo: MetaDoOkr = { ...conversao, meta: 8, unidade: 'h', sentido: 'menor_melhor', indicadorCodigo: 'P02.E.02' }
    expect(comMetaDoOkr({ ...numero, valor: 360, formato: 'duracao' }, 'P02.E.02', [prazo]).meta).toEqual({ alvo: 480, atingido: null })
    expect(comMetaDoOkr(numero, 'P02.E.01', [conversao]).meta).toBe('sua-meta')
  })

  it('mostra meta em branco em cinza e o percentual onde há meta e número', () => {
    const okrs = ['Fechar mais: conversão de orçamentos acima de 30% (meta já escrita pelo dono); perdas em [SUA META]%.']
    const { container } = render(<OkrsDoPainel okrs={okrs} metas={[conversao]} comparavel numeroDe={() => numero} />)
    expect(container.querySelector('[data-em-branco]')?.textContent).toBe('meta a definir')
    expect(container.querySelector('[data-meta-do-okr]')?.textContent).toContain('80% da meta · fora da meta')
    expect(container.querySelectorAll('[data-meta-do-okr]')).toHaveLength(1)
  })
})
