import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { AvisoDoCanal } from '../dados/useCanalAnonimo'
import { CanalAnonimo } from './CanalAnonimo'

afterEach(cleanup)

const aviso = (mes: string, desfecho: string, quantidade: number): AvisoDoCanal => ({ mes, desfecho, quantidade, geradoEm: '2027-02-02T12:00:00Z' })
const mostrar = (lista: AvisoDoCanal[] | null | Error, painel = 10) =>
  render(<CanalAnonimo painel={painel} ativo ler={() => (lista instanceof Error ? Promise.reject(lista) : Promise.resolve(lista))} />)

describe('canal de aviso anônimo', () => {
  it('mês, desfecho e total; a frase de que não há quem avisou; nenhum botão de abrir aviso', async () => {
    mostrar([aviso('2027-02-01', 'em_apuracao', 1), aviso('2027-02-01', 'procedente', 4), aviso('2027-01-01', 'improcedente', 0)])
    expect(await screen.findByText('fevereiro de 2027')).toBeTruthy()
    expect(screen.getByText('1 em apuração · 4 procedentes')).toBeTruthy()
    expect(screen.getByText('5')).toBeTruthy()
    expect(screen.getByText('0')).toBeTruthy()
    expect(screen.getByText(/nunca mostra quem avisou/)).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('sem nenhuma leitura: aguardando o sistema, e não zero', async () => {
    mostrar([], 11)
    expect(await screen.findByText('aguardando implantação')).toBeTruthy()
    expect(screen.queryByText('0')).toBeNull()
  })

  it('banco sem o canal ou painel que não o tem: a seção não aparece; falha diz que falhou', async () => {
    const sem = mostrar(null)
    await Promise.resolve()
    expect(sem.container.textContent).toBe('')
    cleanup()
    expect(mostrar([aviso('2027-02-01', 'procedente', 1)], 2).container.textContent).toBe('')
    cleanup()
    mostrar(new Error('caiu'))
    expect(await screen.findByText('não foi possível carregar')).toBeTruthy()
  })
})
