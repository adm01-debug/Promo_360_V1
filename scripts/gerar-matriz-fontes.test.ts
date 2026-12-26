// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { acharOrigem, donosDosAlertas, escrever, itensDaFicha, montar } from './gerar-matriz-fontes'

const catalogo = (arquivo: string) =>
  (JSON.parse(readFileSync(new URL(`../docs/paineis/catalogo/${arquivo}`, import.meta.url), 'utf8')) as { codigo: string }[]).map((i) => i.codigo)

describe('matriz de ligações', () => {
  const { linhas, retrato } = montar()

  it('traz todo indicador, número de entrada e alerta das fichas, uma vez cada', () => {
    const esperados = ['indicadores.json', 'entrada.json', 'alertas.json'].flatMap(catalogo)
    expect(linhas.map((l) => l.codigo).sort()).toEqual([...esperados].sort())
    expect(new Set(esperados).size).toBe(esperados.length)
  })

  it('o arquivo publicado é o que o script gera', () => {
    expect(readFileSync(new URL('../docs/plano/MATRIZ-FONTES.md', import.meta.url), 'utf8')).toBe(escrever(linhas, retrato))
  })

  it('espera um sistema só quando diz qual; sem origem escrita, diz que não sabe', () => {
    expect(linhas.filter((l) => l.estado === 'sistema' && !l.origem)).toEqual([])
    expect(linhas.filter((l) => l.estado === 'nao_diz' && l.origem)).toEqual([])
    expect(linhas.filter((l) => l.tipo === 'alerta' && l.estado === 'nao_diz')).toEqual([])
  })

  it('nome igual vale; parecido fica marcado; empate ou distante não vira palpite', () => {
    const itens = itensDaFicha('- **Vendas abaixo do piso de margem:** x. Fonte: Gifts.\n1. **Caixa livre:** y. Fontes: Finance.\n- **Sem origem:** z.')
    expect(acharOrigem('Caixa livre', itens)).toEqual({ origem: 'Finance', aproximada: false })
    expect(acharOrigem('Vendas abaixo do piso', itens)).toEqual({ origem: 'Gifts', aproximada: true })
    expect(acharOrigem('Sem origem', itens)).toBeNull()
    expect(acharOrigem('Comunicação', itens)).toBeNull()
    const empate = itensDaFicha('- **Prazo de entrega curto:** x. Fonte: Loggi.\n- **Prazo de entrega longo:** y. Fonte: Supply.')
    expect(acharOrigem('Prazo de entrega', empate)).toBeNull()
  })

  it('alerta: vale a seção em que ele está', () => {
    const donos = donosDosAlertas('### Visão — 2\n| A-P12-G1-02 | x |\n## Esperando número depois — 1\n| A-P01-G0-02 e A-P04-G0-01 | Finance | y |')
    expect(Object.fromEntries(donos)).toEqual({ 'A-P12-G1-02': 'Visão', 'A-P01-G0-02': 'Finance', 'A-P04-G0-01': 'Finance' })
  })
})
