import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import { leitorCom, TUDO_LIBERADO } from '../auth/teste/permissoes'
import * as fonte from '../dados/fonteDasFichas'
import type { Ficha } from './fichas'
import { PaginaPainel } from './PaginaPainel'

const acesso: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'u1', email: 'pessoa@exemplo.com' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  permissoes: TUDO_LIBERADO,
}

const fichaDeTeste: Ficha = {
  n: 7,
  nome: 'Gravação',
  pergunta: 'Sai certo e a tempo?',
  quem_ve: 'O dono',
  fontes: ['Fast'],
  estado: 'liga em parte',
  estado_nota: 'Só o Fast entrega leitura hoje.',
  entrada: [
    { nome: 'Ordens em risco de atraso', o_que_e: 'Ordens que terminam depois da data.' },
    { nome: 'Fila da gravação', o_que_e: 'Ordens esperando máquina.' },
  ],
  familias: [{ pergunta: 'O que está atrasado?', indicadores: ['Ordens atrasadas — passaram da data'] }],
  alertas: [{ nome: 'Ordem parada', regra: 'Parada há mais de um dia', quando: 'na hora' }],
}

function abrir(rota: string, comAcesso: Acesso = acesso) {
  return render(
    <ContextoDeAcesso.Provider value={comAcesso}>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route path="painel/:slug" element={<PaginaPainel />} />
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}

describe('estados da página do painel', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('ficha entregue (pelo banco, a quem entrou): pergunta, nota de estado, números de entrada aguardando implantação e famílias', async () => {
    vi.spyOn(fonte, 'obterFicha').mockResolvedValue({ estado: 'pronta', ficha: fichaDeTeste })
    const { container } = abrir('/painel/gravacao')
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(screen.getByText('Sai certo e a tempo?')).toBeTruthy()
    expect(screen.getByText(/Só o Fast entrega leitura hoje\./)).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Números de entrada' })).toBeTruthy()
    const cartoes = container.querySelectorAll('[data-cartao-numero]')
    expect(cartoes).toHaveLength(2)
    expect(cartoes[0]?.textContent).toContain('Ordens em risco de atraso')
    expect(cartoes[0]?.textContent).toContain('aguardando implantação')
    expect(screen.getByRole('heading', { name: 'Indicadores por pergunta' })).toBeTruthy()
    expect(screen.getByText('O que está atrasado?')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('origem desligada: nome do painel e "aguardando implantação", sem nenhum texto de ficha', async () => {
    vi.spyOn(fonte, 'obterFicha').mockResolvedValue({ estado: 'aguardando implantação' })
    const { container } = abrir('/painel/gravacao')
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(screen.getByText('aguardando implantação')).toBeTruthy()
    expect(container.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Números de entrada' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Alertas previstos' })).toBeNull()
    expect(container.querySelector('[data-cartao-numero]')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('carregando: esqueleto com o nome do painel para leitor de tela', () => {
    vi.spyOn(fonte, 'obterFicha').mockReturnValue(new Promise(() => {}))
    const { container } = abrir('/painel/gravacao')
    expect(container.querySelector('[data-vazio="carregando"]')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('painel Gravação')
  })

  it('erro: mostra o motivo e "tentar de novo" pede a ficha outra vez', async () => {
    const obter = vi.spyOn(fonte, 'obterFicha').mockRejectedValue(new Error('sem resposta do banco'))
    abrir('/painel/gravacao')
    const alerta = await screen.findByRole('alert')
    expect(alerta.textContent).toContain('Não foi possível ler este painel agora')
    expect(alerta.textContent).toContain('sem resposta do banco')
    expect(obter).toHaveBeenCalledTimes(1)

    obter.mockResolvedValue({ estado: 'aguardando implantação' })
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Gravação' })).toBeTruthy()
    expect(obter).toHaveBeenCalledTimes(2)
  })

  it('o banco recusa (sem permissão): estado "sem permissão", sem o nome do painel e sem "tentar de novo"', async () => {
    vi.spyOn(fonte, 'obterFicha').mockRejectedValue(new fonte.FalhaAoLerFicha('sem-permissao', 'Sem acesso a este painel.'))
    const { container } = abrir('/painel/gravacao')
    await waitFor(() => expect(container.querySelector('[data-vazio="sem-permissao"]')).toBeTruthy())
    expect(screen.queryByText(/Gravação/)).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull()
  })

  it('sem o painel liberado nas permissões: "sem permissão" e a ficha nem é pedida', () => {
    const obter = vi.spyOn(fonte, 'obterFicha')
    const { container } = abrir('/painel/gravacao', { ...acesso, permissoes: leitorCom(1) })
    expect(container.querySelector('[data-vazio="sem-permissao"]')).toBeTruthy()
    expect(obter).not.toHaveBeenCalled()
  })
})
