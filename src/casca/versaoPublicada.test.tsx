import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SEM_PERMISSOES, type Perfil } from '../auth/permissoes'
import { PAINEIS } from '../paineis/fichas'
import { VERSAO_PUBLICADA } from '../versaoPublicada'
import { TrilhoLateral } from './TrilhoLateral'

afterEach(cleanup)

const permissoes = {
  ...SEM_PERMISSOES,
  perfil: 'master' as Perfil,
  paineis: PAINEIS.map((p) => p.n),
}

function montar(recolhido = false) {
  return render(
    <MemoryRouter initialEntries={['/painel/visao-geral']}>
      <TrilhoLateral permissoes={permissoes} recolhido={recolhido} />
    </MemoryRouter>,
  )
}

describe('versao publicada no rodape (etapa 246)', () => {
  it('o rodape mostra o identificador injetado no build', () => {
    const { container } = montar()
    const rodape = container.querySelector('[data-versao]')
    expect(rodape).not.toBeNull()
    expect(rodape?.getAttribute('data-versao')).toBe(VERSAO_PUBLICADA)
    expect(rodape?.textContent).toContain(VERSAO_PUBLICADA)
  })

  // Regra 9339 ao contrario: o identificador nao pode sumir quando o trilho recolhe.
  it('o identificador continua no documento com o trilho recolhido', () => {
    const { container } = montar(true)
    const rodape = container.querySelector('[data-versao]')
    expect(rodape).not.toBeNull()
    expect(rodape?.className).toContain('sr-only')
    expect(rodape?.getAttribute('data-versao')).toBe(VERSAO_PUBLICADA)
  })
})
