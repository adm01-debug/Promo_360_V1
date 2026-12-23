import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router-dom'
import { Gaveta } from './Gaveta'
import { useGaveta } from './useGaveta'

afterEach(cleanup)

function Cena({ estado }: { estado?: 'ok' | 'sem-permissao' | 'carregando' | 'erro' | 'sem-dado' }) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setAberta(true)}>
        abrir detalhe
      </button>
      <button type="button">outro botão da página</button>
      <Gaveta
        aberta={aberta}
        titulo="Indicador de demonstração"
        subtitulo="definição de demonstração"
        aoFechar={() => setAberta(false)}
        estado={estado}
        rodape={<button type="button">ação do rodapé</button>}
      >
        <p>conteúdo reservado</p>
        <a href="https://sistema-a.exemplo.invalid/">ligação do conteúdo</a>
      </Gaveta>
    </>
  )
}

function abrirPeloBotao() {
  const origem = screen.getByRole('button', { name: 'abrir detalhe' })
  origem.focus()
  fireEvent.click(origem)
  return origem
}

describe('Gaveta', () => {
  it('é um diálogo modal com título, e o foco entra nele ao abrir', () => {
    render(<Cena />)
    expect(screen.queryByRole('dialog')).toBeNull()
    abrirPeloBotao()
    const dialogo = screen.getByRole('dialog', { name: 'Indicador de demonstração' })
    expect(dialogo.getAttribute('aria-modal')).toBe('true')
    expect(dialogo.contains(document.activeElement)).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('Esc fecha e devolve o foco ao botão de origem', () => {
    render(<Cena />)
    const origem = abrirPeloBotao()
    expect(document.activeElement).not.toBe(origem)
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(origem)
    expect(document.body.style.overflow).toBe('')
  })

  it('Tab não sai da gaveta enquanto aberta', () => {
    render(<Cena />)
    abrirPeloBotao()
    const dialogo = screen.getByRole('dialog')
    const fechar = screen.getByRole('button', { name: 'Fechar o detalhe' })
    const ultimo = screen.getByRole('button', { name: 'ação do rodapé' })

    ultimo.focus()
    expect(fireEvent.keyDown(ultimo, { key: 'Tab' })).toBe(false)
    expect(document.activeElement).toBe(fechar)

    expect(fireEvent.keyDown(fechar, { key: 'Tab', shiftKey: true })).toBe(false)
    expect(document.activeElement).toBe(ultimo)

    // no meio, o Tab segue o caminho normal do navegador, ainda dentro do diálogo
    const meio = screen.getByRole('link', { name: 'ligação do conteúdo' })
    meio.focus()
    expect(fireEvent.keyDown(meio, { key: 'Tab' })).toBe(true)
    expect(dialogo.contains(document.activeElement)).toBe(true)
  })

  it('`sem-permissao` não renderiza `children` nem o rodapé', () => {
    render(<Cena estado="sem-permissao" />)
    abrirPeloBotao()
    expect(screen.queryByText('conteúdo reservado')).toBeNull()
    expect(screen.queryByRole('button', { name: 'ação do rodapé' })).toBeNull()
    expect(screen.getByText('você não tem acesso a este conteúdo')).toBeTruthy()
  })

  it('carregando, erro e sem dado passam pelo EstadoVazio', () => {
    render(<Cena estado="carregando" />)
    abrirPeloBotao()
    expect(screen.getByRole('status')).toBeTruthy()
    cleanup()
    render(<Cena estado="erro" />)
    abrirPeloBotao()
    expect(screen.getByRole('alert')).toBeTruthy()
    cleanup()
    render(<Cena estado="sem-dado" />)
    abrirPeloBotao()
    expect(screen.getByText('sem dado')).toBeTruthy()
  })

  it('clicar no fundo escurecido fecha', () => {
    render(<Cena />)
    abrirPeloBotao()
    fireEvent.click(document.querySelector('[data-veu]')!)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

function PaginaComGaveta() {
  const gaveta = useGaveta()
  const local = useLocation()
  return (
    <>
      <output data-testid="endereco">{local.pathname + local.search}</output>
      <button type="button" onClick={() => gaveta.abrir('P07.F1.I01')}>
        abrir P07.F1.I01
      </button>
      <Gaveta aberta={gaveta.aberta} titulo={gaveta.codigo ?? ''} aoFechar={gaveta.fechar}>
        <p>detalhe</p>
      </Gaveta>
    </>
  )
}

describe('useGaveta: o estado mora no endereço', () => {
  const montar = (entrada: string) => {
    const roteador = createMemoryRouter([{ path: '/painel/:slug', element: <PaginaComGaveta /> }], {
      initialEntries: [entrada],
    })
    render(<RouterProvider router={roteador} />)
    return roteador
  }
  const endereco = () => screen.getByTestId('endereco').textContent

  it('abrir muda o endereço para `?detalhe=P07.F1.I01` e voltar fecha', async () => {
    const roteador = montar('/painel/gravacao?periodo=este-mes')
    fireEvent.click(screen.getByRole('button', { name: 'abrir P07.F1.I01' }))
    expect(endereco()).toBe('/painel/gravacao?periodo=este-mes&detalhe=P07.F1.I01')
    expect(screen.getByRole('dialog', { name: 'P07.F1.I01' })).toBeTruthy()

    await act(() => roteador.navigate(-1))
    expect(endereco()).toBe('/painel/gravacao?periodo=este-mes')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('endereço com `?detalhe=` já abre a gaveta; fechar tira só esse parâmetro', () => {
    montar('/painel/gravacao?detalhe=P07.F1.I01&periodo=este-mes')
    expect(screen.getByRole('dialog', { name: 'P07.F1.I01' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fechar o detalhe' }))
    expect(endereco()).toBe('/painel/gravacao?periodo=este-mes')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
