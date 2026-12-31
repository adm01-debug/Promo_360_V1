import { describe, expect, it } from 'vitest'
import { VERSAO_PUBLICADA } from './versaoPublicada'

describe('VERSAO_PUBLICADA', () => {
  it('e uma string nunca vazia (build injeta commit; teste cai no rotulo de desenvolvimento)', () => {
    expect(typeof VERSAO_PUBLICADA).toBe('string')
    expect(VERSAO_PUBLICADA.length).toBeGreaterThan(0)
  })
})
