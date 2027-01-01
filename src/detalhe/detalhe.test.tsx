import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FalhaDeLeitura } from '../dados/leituraDoMotor'
import type { EtapaLida, FichaDoBanco } from '../dados/useDetalhe'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { recorteDe } from '../dados/useRecorte'
import { AbrirDetalhe } from '../paineis/AbrirDetalhe'
import { FichaDoColaborador } from './FichaDoColaborador'
import { PaginaDoPedido } from './PaginaDoPedido'

afterEach(cleanup)

const numero = (codigo: string, troca: Partial<NumeroDoPainel> = {}): NumeroDoPainel => ({
  codigo, nome: `Número ${codigo}`, familia: 'F1', naEntrada: false, unidade: 'un', sentido: 'neutro', valor: 7, nAmostra: 1, periodoTipo: 'mes',
  comparacao: null, meta: null, estado: 'com_dado', fonte: 'dp', geradoEm: new Date().toISOString(), referenciaAbrir: null, ...troca,
})
const restrito = (codigo: string) => numero(codigo, { valor: null, estado: 'sem_permissao' })
const FICHA: FichaDoBanco = {
  cadastro: { nome: 'Pessoa Fictícia', situacao: 'ativo', setor: 'Setor Fictício', cargo: null, unidade: null, gestor: null, fonte: 'dp', geradoEm: new Date().toISOString() },
  blocos: [
    { bloco: 'custo', numeros: [restrito('P10.F2.I02')] },
    { bloco: 'presenca', numeros: [numero('P10.F1.I01'), restrito('P10.F1.I02'), numero('P10.F1.I04', { valor: null, estado: 'sem_dado' })] },
    { bloco: 'advertencias', numeros: [numero('P10.F4.I04', { valor: null, estado: 'aguardando_implantacao' })] },
    { bloco: 'comunicacao', numeros: [] },
    { bloco: 'entrega', numeros: [numero('P10.F5.I08')] },
    { bloco: 'tarefas', numeros: [numero('P10.F5.I01')] },
  ],
}
const abrir = (rota: string, elemento: React.ReactElement, em: string) =>
  render(
    <MemoryRouter initialEntries={[em]}>
      <Routes>
        <Route path={rota} element={elemento} />
      </Routes>
    </MemoryRouter>,
  )
const bloco = (nome: string) => within(document.querySelector<HTMLElement>(`[data-bloco="${nome}"]`)!)

describe('ficha do colaborador', () => {
  it('L1 - mostra o cadastro e os demais blocos, cada um com o seu estado', async () => {
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.resolve(FICHA)} />, '/pessoa/dp-1')
    await screen.findByText('Pessoa Fictícia')
    expect([...document.querySelectorAll('[data-bloco]')].map((b) => b.getAttribute('data-bloco'))).toEqual([
      'cadastro', 'custo', 'presenca', 'advertencias', 'comunicacao', 'entrega', 'tarefas', 'comparacao', 'linha-do-dia', 'resumos',
    ])
    // Tudo restrito (ou painel que a pessoa não vê): o bloco não diz nem o nome dos números.
    expect(bloco('custo').getByText('você não tem acesso a este conteúdo')).toBeTruthy()
    expect(bloco('custo').queryByText('Número P10.F2.I02')).toBeNull()
    expect(bloco('comunicacao').getByText('você não tem acesso a este conteúdo')).toBeTruthy()
    // Misto: cada linha com o seu estado, e nunca zero.
    expect(bloco('presenca').getByText('sem dado')).toBeTruthy()
    expect(bloco('presenca').queryByText('0')).toBeNull()
    expect(bloco('advertencias').getByText('aguardando implantação')).toBeTruthy()
  })

  it('com as chaves jurídicas desligadas, diz qual falta', async () => {
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.resolve(FICHA)} />, '/pessoa/dp-1')
    await screen.findByText('Pessoa Fictícia')
    expect(bloco('comparacao').getByText(/"Comparação entre pessoas"/)).toBeTruthy()
    expect(bloco('linha-do-dia').getByText(/"Linha do dia individual"/)).toBeTruthy()
  })

  it('não põe o nome da pessoa na aba', async () => {
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.resolve(FICHA)} />, '/pessoa/dp-1')
    await screen.findByText('Pessoa Fictícia')
    expect(document.title).toBe('Ficha do colaborador · Promo 360')
  })

  it('recusa, falha e banco sem a função: cada um com o seu estado', async () => {
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.reject(new FalhaDeLeitura('x', 'sem-permissao'))} />, '/pessoa/dp-1')
    await screen.findByText('você não tem acesso a este conteúdo')
    expect(document.querySelector('[data-bloco]')).toBeNull()
    cleanup()
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.reject(new Error('x'))} />, '/pessoa/dp-1')
    await screen.findByRole('alert')
    cleanup()
    abrir('/pessoa/:chave', <FichaDoColaborador ler={() => Promise.resolve(null)} />, '/pessoa/dp-1')
    await screen.findByText('Esta leitura ainda não foi publicada no banco.')
  })
})

describe('linha do pedido', () => {
  const etapa = (troca: Partial<EtapaLida>): EtapaLida => ({
    etapa: 'gravacao', rotulo: 'Gravação', total: 480, trabalhado: 120, espera: 360, voltas: 2, fonte: 'fast', geradoEm: new Date().toISOString(), referenciaAbrir: null, ...troca,
  })

  it('separa trabalho de espera; sem o evento de início mostra só o total', async () => {
    const etapas = [etapa({ etapa: 'triagem', rotulo: 'Triagem', total: 90, trabalhado: null, espera: null, voltas: null }), etapa({})]
    abrir('/pedido/:chave', <PaginaDoPedido ler={() => Promise.resolve(etapas)} />, '/pedido/123')
    await screen.findByRole('figure')
    const de = (nome: string) => document.querySelector<HTMLElement>(`[data-etapa="${nome}"]`)!
    expect(de('Triagem').textContent).toContain('falta o evento de início')
    expect(de('Triagem').querySelector('[data-barra="espera"]')).toBeNull()
    expect(de('Triagem').querySelector('[data-barra="total"]')).toBeTruthy()
    expect(de('Gravação').querySelector<HTMLElement>('[data-barra="espera"]')!.style.width).toBe('75%')
    expect(de('Gravação').textContent).toContain('voltou 2 vezes')
  })

  it('pedido sem leitura diz que nenhum sistema mandou', async () => {
    abrir('/pedido/:chave', <PaginaDoPedido ler={() => Promise.resolve([])} />, '/pedido/123')
    await screen.findByText('Nenhum sistema mandou ainda o tempo deste pedido por etapa.')
  })
})

describe('caminho até o detalhe', () => {
  it('só aparece com a pessoa ou o pedido escolhido no filtro', () => {
    const ver = (busca: string) => render(<MemoryRouter><AbrirDetalhe recorte={recorteDe(new URLSearchParams(busca))} /></MemoryRouter>)
    expect(ver('').container.textContent).toBe('')
    ver('pessoa=dp 1&pedido=77')
    expect(screen.getByRole('link', { name: 'Abrir a ficha do colaborador' }).getAttribute('href')).toBe('/pessoa/dp%201')
    expect(screen.getByRole('link', { name: 'Ver a linha do pedido' }).getAttribute('href')).toBe('/pedido/77')
    cleanup()
    ver('pedido=77&periodo=mes-anterior&cliente=9')
    expect(screen.getByRole('link').getAttribute('href')).toBe('/pedido/77?periodo=mes-anterior')
  })
})
