import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { TEXTO_DO_SELO, TEXTO_DO_SEMAFORO, TITULO_DO_VAZIO } from '../design/textosDeEstado'
import { Guia } from './Guia'

afterEach(cleanup)

it('explica toda cor, todo estado e todo selo que existe na tela', () => {
  render(<Guia />)
  for (const texto of [...Object.values(TEXTO_DO_SEMAFORO), ...Object.values(TITULO_DO_VAZIO), ...Object.values(TEXTO_DO_SELO)]) {
    expect(screen.getAllByText(texto).length, texto).toBeGreaterThan(0)
  }
  // Estado de exemplo não pode soar como falha de verdade para quem usa leitor de tela.
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})
