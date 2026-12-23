import { describe, expect, it } from 'vitest'
import { PAINEIS } from './fichas'
import { PaginaPainel } from './PaginaPainel'
import { PAGINA_DO_PAINEL, paginaDoEndereco } from './registro'

describe('registro dos painéis', () => {
  it('tem uma página para cada um dos 13 endereços', () => {
    expect(Object.keys(PAGINA_DO_PAINEL)).toEqual(PAINEIS.map((p) => p.slug))
    for (const painel of PAINEIS) expect(paginaDoEndereco(painel.slug)).toBe(PAGINA_DO_PAINEL[painel.slug])
  })

  it('endereço desconhecido cai na página genérica, que avisa "Painel não encontrado"', () => {
    expect(paginaDoEndereco('nao-existe')).toBe(PaginaPainel)
    expect(paginaDoEndereco('constructor')).toBe(PaginaPainel)
    expect(paginaDoEndereco(undefined)).toBe(PaginaPainel)
  })
})
