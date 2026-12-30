import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import type { AlertaAberto } from '../../dados/useAlertas'
import type { NumeroDoPainel } from '../../dados/useIndicadores'
import type { Leitura } from '../../dados/leituraDoMotor'
import type { UsoDoPlano } from '../../dados/useUsoPlano'
import type { EstadoDoDado } from '../../design/estado'
import { porCodigo } from '../dadosReais'
import { SEM_ENVIO_DO_RESUMO, TODOS_OS_AVISOS_CHEGARAM } from '../textos'
import { Entrada } from './Entrada'

afterEach(cleanup)

const numero = (codigo: string, valor: number | null, estado: NumeroDoPainel['estado'] = 'com_dado'): NumeroDoPainel => ({
  codigo, nome: codigo, familia: 'F2', naEntrada: false, unidade: 'h', sentido: 'menor_melhor', valor, nAmostra: null, periodoTipo: 'dia',
  comparacao: null, meta: null, estado, fonte: 'vigia', geradoEm: new Date().toISOString(), referenciaAbrir: null,
})

const alerta = (regra: string): AlertaAberto => ({
  id: regra, regra, nome: 'aviso de teste', gravidade: 'critico', emSilencio: false, nivel: null, setor: null,
  abertaEm: new Date().toISOString(), olhadoEm: null, valorObservado: null, limiteUsado: null, segundoSinal: null,
  desfecho: null, fonte: 'vigia', atualizadaEm: new Date().toISOString(), referenciaAbrir: null,
})

const semUso: Leitura<UsoDoPlano | null> = { situacao: 'sem_dado', dados: null, lidoEm: null }

const montar = (opcoes: { numeros?: NumeroDoPainel[]; alertas?: AlertaAberto[]; estado?: EstadoDoDado } = {}) =>
  render(
    <Entrada
      numeros={porCodigo(opcoes.numeros ?? [])}
      alertas={opcoes.alertas ?? []}
      uso={semUso}
      estado={opcoes.estado ?? 'ok'}
    />,
  )

const trecho = (codigo: string) =>
  document.querySelector<HTMLElement>(`[data-trecho="${codigo}"]`)!.textContent!.replace(/\s/g, ' ')

describe('entrada do painel Sistemas', () => {
  it('resumo das 8h que não saiu deixa o trecho em vermelho, com a última data real', () => {
    montar({
      numeros: [numero('P13.F2.I08', 0), numero('P13.F2.I09', 30)],
      alertas: [alerta('vigia:resumo:2026-12-30')],
    })
    const caixa = document.querySelector('[data-trecho="P13.F2.I09"]')!
    expect(caixa.getAttribute('data-resumo-nao-saiu')).toBe('sim')
    expect(caixa.className).toContain('border-critico-borda')
    expect(trecho('P13.F2.I09')).toContain('30 h')
  })

  it('resumo que saiu hoje não fica em vermelho', () => {
    montar({ numeros: [numero('P13.F2.I09', 2)] })
    const caixa = document.querySelector('[data-trecho="P13.F2.I09"]')!
    expect(caixa.getAttribute('data-resumo-nao-saiu')).toBe('nao')
    expect(caixa.className).not.toContain('border-critico-borda')
  })

  it('a idade do resumo vem em horas e não pode ser lida como minutos', () => {
    montar({ numeros: [numero('P13.F2.I08', 0), numero('P13.F2.I09', 2)] })
    expect(trecho('P13.F2.I09')).toContain('2 h')
    expect(trecho('P13.F2.I09')).not.toContain('2 min')
  })

  it('sem resumo registrado mostra o vazio explicado, nunca zero', () => {
    montar({ numeros: [] })
    expect(trecho('P13.F2.I09')).toContain(SEM_ENVIO_DO_RESUMO)
    expect(trecho('P13.F2.I09')).not.toMatch(/\b0\b/)
  })

  it('nenhum alerta crítico perdido vira a frase de que tudo chegou', () => {
    montar({ numeros: [numero('P13.F2.I08', 0)] })
    expect(trecho('P13.F2.I08')).toContain(TODOS_OS_AVISOS_CHEGARAM)
    expect(trecho('P13.F2.I08')).not.toMatch(/\b0\b/)
  })

  it('aviso crítico perdido aparece em vermelho com a contagem', () => {
    montar({ numeros: [numero('P13.F2.I08', 3)], alertas: [alerta('vigia:alerta_sem_entrega')] })
    const trechoI08 = trecho('P13.F2.I08')
    expect(trechoI08).toContain('3')
    expect(trechoI08).toContain('aviso de teste')
    expect(trechoI08).not.toContain(TODOS_OS_AVISOS_CHEGARAM)
  })

  it.each<EstadoDoDado>(['carregando', 'erro', 'sem-dado', 'aguardando-implantacao', 'historico-em-formacao', 'sem-permissao'])(
    'no estado %s o painel explica o vazio e não inventa número',
    (estado) => {
      montar({ estado })
      const caixas = [...document.querySelectorAll('[data-trecho]')]
      expect(caixas.length).toBeGreaterThan(0)
      expect(document.body.textContent).not.toMatch(/\b0\b/)
    },
  )

  it('não fala de percentual no ar nem de tempo de atividade', () => {
    montar({ numeros: [numero('P13.F2.I08', 0), numero('P13.F2.I09', 2)] })
    expect(document.body.textContent).not.toMatch(/% ?no ar/i)
    expect(document.body.textContent).not.toMatch(/uptime/i)
  })
})