import { describe, expect, it, vi } from 'vitest'
import { lerFaturadoPorDia, mesDeHoje } from './useFaturadoPorDia'

const ponto = (dia: string, valor: number) => ({ dia, valor, periodoTipo: 'mes' })

describe('faturado dia a dia', () => {
  it('só o mês corrente, do indicador do faturado', async () => {
    const serie = vi.fn().mockResolvedValue([ponto('2026-12-31', 900), ponto('2027-01-04', 100), ponto('2027-01-05', 250)])
    expect(await lerFaturadoPorDia({ empresa: 'todas' }, '2027-01', serie)).toEqual([ponto('2027-01-04', 100), ponto('2027-01-05', 250)])
    expect(serie).toHaveBeenCalledWith(1, 'P01.F2.I01', { empresa: 'todas' })
  })

  it('banco sem histórico não é erro', async () => {
    expect(await lerFaturadoPorDia({ empresa: 'todas' }, '2027-01', vi.fn().mockResolvedValue(null))).toEqual([])
  })

  it('o mês vira à meia-noite de São Paulo, não à de Londres', () => {
    expect(mesDeHoje(new Date('2027-02-01T02:00:00Z'))).toBe('2027-01')
    expect(mesDeHoje(new Date('2027-02-01T03:00:00Z'))).toBe('2027-02')
  })
})
