// As nove telas da administração (etapas 227 a 234 e 058) com um banco de mentira: o que mostram, o que mandam gravar
// e o que recusam. As regras de permissão de verdade são do banco (supabase/tests/122_administracao.sql).
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ContextoDeAcesso, type Acesso } from '../auth/contexto'
import type { Perfil } from '../auth/permissoes'
import { textoDaRecusa } from '../dados/useAdmin'
import { camposMudados } from './diferenca'
import { acerto, escreverPausas, lerPausas, lerZonas, numeroDigitado } from './campos'
import { periodosDeMeta } from './periodosDeMeta'
import { POR_PAGINA } from './Paginas'
import RotasDaAdministracao from './RotasDaAdministracao'

type Resposta = { data: unknown; error: { code: string; message: string } | null }
const banco = vi.hoisted(() => ({
  respostas: {} as Record<string, unknown>,
  erros: {} as Record<string, { code: string; message: string }>,
  chamadas: [] as { funcao: string; argumentos: Record<string, unknown> }[],
  codigoCerto: true,
}))

vi.mock('../dados/cliente', () => ({
  supabase: {
    rpc: (funcao: string, argumentos: Record<string, unknown>): Promise<Resposta> => {
      banco.chamadas.push({ funcao, argumentos })
      const erro = banco.erros[funcao]
      return Promise.resolve(erro ? { data: null, error: erro } : { data: banco.respostas[funcao] ?? [], error: null })
    },
    auth: {
      mfa: {
        listFactors: () => Promise.resolve({ data: { totp: [{ id: 'fator' }] }, error: null }),
        challengeAndVerify: () => Promise.resolve({ data: null, error: banco.codigoCerto ? null : { code: 'mfa_verification_failed' } }),
      },
    },
  },
}))

const SEM_MUDANCA = { valor_anterior: null, mudou_quem: null, mudou_quando: null, mudou_motivo: null }
const parametro = (chave: string, valor: unknown, troca: Record<string, unknown> = {}) => ({
  chave,
  valor,
  tipo: typeof valor === 'number' ? 'number' : Array.isArray(valor) ? 'array' : 'string',
  unidade: null,
  descricao: `descrição de ${chave}`,
  fonte: 'Q29/Q30',
  estado: 'vigente',
  ...SEM_MUDANCA,
  ...troca,
})
const usuario = (troca: Record<string, unknown> = {}) => ({
  usuario_id: 'u-1',
  pessoa_id: 'p-1',
  nome_exibicao: 'Leitora Fictícia',
  perfil: 'leitor',
  eh_coordenador_comercial: false,
  ativo: true,
  motivo_inativo: null,
  paineis: [7],
  dados_sensiveis: [],
  criado_em: '2026-12-23T12:00:00Z',
  ...troca,
})
const regra = (troca: Record<string, unknown> = {}) => ({
  codigo: 'A-P01-G0-01',
  nome: 'Regra fictícia',
  texto_regra: 'Quando passar do limite.',
  quando_avisar: 'na_hora',
  seguranca_fisica: false,
  ligada_a_numero: true,
  fase: 'silencio',
  silencio_inicio: null,
  silencio_fim_maximo: null,
  limites: [{ nome: 'limite principal', valor: 2, unidade: 'horas', fonte: 'ficha', estado: 'vigente', anterior: null, quem: null, quando: null, motivo: null }],
  disparos: 0,
  confirmados: 0,
  com_desfecho: 0,
  ...troca,
})
const chave = (troca: Record<string, unknown> = {}) => ({
  codigo: 'pessoa_onde_esteve',
  descricao: 'Detalhe onde esteve',
  ligada: false,
  parecer_referencia: null,
  parecer_data: null,
  parecer_autor: null,
  termo_ciencia_referencia: null,
  termo_ciencia_data: null,
  ligada_em: null,
  ...troca,
})

const pedido = (troca: Record<string, unknown> = {}) => ({
  id: 1,
  usuario_id: 'u-1',
  nome_exibicao: 'Leitora Fictícia',
  pedido_em: '2026-12-29T10:00:00Z',
  estado: 'aberto',
  atendido_por: null,
  atendido_em: null,
  ...troca,
})

function abrir(tela: string, perfil: Perfil = 'master') {
  const acesso: Acesso = {
    etapa: 'autenticado',
    usuario: { id: 'eu', email: 'eu@exemplo.invalid' },
    sessaoExpirada: false,
    erro: null,
    sair: async () => {},
    conferirDeNovo: async () => {},
    permissoes: { situacao: 'pronto', permissoes: { perfil, paineis: [], dadosSensiveis: [], podeAdministrar: true, ativo: true } },
  }
  return render(
    <ContextoDeAcesso.Provider value={acesso}>
      <MemoryRouter initialEntries={[`/administracao/${tela}`]}>
        <Routes>
          <Route path="administracao/*" element={<RotasDaAdministracao />} />
        </Routes>
      </MemoryRouter>
    </ContextoDeAcesso.Provider>,
  )
}
const gravacoes = (funcao: string) => banco.chamadas.filter((c) => c.funcao === funcao)
const gaveta = () => within(screen.getByRole('dialog'))
const escreverMotivo = (texto = 'motivo do teste') => fireEvent.change(gaveta().getByLabelText(/^Motivo/), { target: { value: texto } })
const gravar = (botao = 'Gravar') => fireEvent.click(gaveta().getByRole('button', { name: botao }))

beforeEach(() => {
  banco.respostas = {}
  banco.erros = {}
  banco.chamadas = []
  banco.codigoCerto = true
})
afterEach(cleanup)

describe('casca da administração', () => {
  it('tem o menu das nove telas e abre em Parâmetros', async () => {
    abrir('')
    expect(within(screen.getByRole('navigation', { name: 'Telas da administração' })).getAllByRole('link')).toHaveLength(9)
    expect(await screen.findByRole('heading', { name: 'Parâmetros' })).toBeTruthy()
  })

  it('banco sem as leituras: aguardando implantação, nunca erro nem lista vazia', async () => {
    banco.erros.administracao_parametros = { code: 'PGRST202', message: 'não existe' }
    const { container } = abrir('parametros')
    await waitFor(() => expect(container.querySelector('[data-vazio="aguardando-implantacao"]')).toBeTruthy())
  })

  it('recusa do banco vira sem permissão; falha vira erro com nova tentativa', async () => {
    banco.erros.administracao_parametros = { code: '42501', message: 'x' }
    const recusada = abrir('parametros')
    await waitFor(() => expect(recusada.container.querySelector('[data-vazio="sem-permissao"]')).toBeTruthy())
    cleanup()
    banco.erros.administracao_parametros = { code: '500', message: 'x' }
    abrir('parametros')
    fireEvent.click(await screen.findByRole('button', { name: /tentar de novo/i }))
    await waitFor(() => expect(gravacoes('administracao_parametros').length).toBeGreaterThanOrEqual(3))
  })
})

describe('parâmetros', () => {
  beforeEach(() => {
    banco.respostas.administracao_parametros = [
      parametro('financeiro.conta_vencida_dias', 7, { unidade: 'dias', valor_anterior: 5, mudou_quem: 'master', mudou_quando: '2026-12-25T12:00:00Z', mudou_motivo: 'ajuste' }),
      parametro('financeiro.inadimplencia_dias', 15, { unidade: 'dias', fonte: 'RN-09' }),
      parametro('motor.enviar_aviso_url', null, { unidade: 'url' }),
      parametro('periodo.padrao', 'este_mes'),
    ]
  })

  it('mostra o valor anterior e quem mudou; endereço técnico não tem botão', async () => {
    const { container } = abrir('parametros')
    await screen.findByText('7 dias')
    expect(container.querySelector('[data-mudou]')?.textContent).toContain('Antes: 5 dias · mudou por dono em 25/12/2026 09:00 · ajuste')
    expect(within(container.querySelector('[data-parametro="motor.enviar_aviso_url"]') as HTMLElement).queryByRole('button')).toBeNull()
    expect(screen.getByText('Este mês')).toBeTruthy()
  })

  it('sem motivo não grava; com motivo manda número, relê e fecha', async () => {
    abrir('parametros')
    fireEvent.click(await screen.findByRole('button', { name: /Ajustar: descrição de financeiro.conta_vencida_dias/ }))
    fireEvent.change(gaveta().getByLabelText('Novo valor (dias)'), { target: { value: '10,5' } })
    gravar()
    expect((await gaveta().findByRole('alert')).textContent).toContain('motivo')
    expect(gravacoes('admin_definir_parametro')).toHaveLength(0)
    escreverMotivo()
    gravar()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(gravacoes('admin_definir_parametro')[0]?.argumentos).toEqual({ p_chave: 'financeiro.conta_vencida_dias', p_valor: 10.5, p_motivo: 'motivo do teste' })
    await waitFor(() => expect(gravacoes('administracao_parametros')).toHaveLength(2))
  })

  it('texto que não é número não chega ao banco; a recusa do banco aparece e a gaveta fica aberta', async () => {
    abrir('parametros')
    fireEvent.click(await screen.findByRole('button', { name: /Ajustar: descrição de financeiro.inadimplencia_dias/ }))
    expect(gaveta().getByRole('note').textContent).toContain('regra do manual (RN-09)')
    escreverMotivo()
    fireEvent.change(gaveta().getByLabelText('Novo valor (dias)'), { target: { value: 'quinze' } })
    gravar()
    expect((await gaveta().findByRole('alert')).textContent).toContain('número')
    expect(gravacoes('admin_definir_parametro')).toHaveLength(0)
    banco.erros.admin_definir_parametro = { code: '22023', message: 'valor inválido para x' }
    fireEvent.change(gaveta().getByLabelText('Novo valor (dias)'), { target: { value: '15' } })
    gravar()
    await waitFor(() => expect(gaveta().getByRole('alert').textContent).toBe('Não gravado: valor inválido para x.'))
  })
})

describe('metas', () => {
  it('todo resultado-chave da ficha tem linha, e o que não tem meta mostra "meta a definir"', async () => {
    banco.respostas.okr_metas = [{ trecho: 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)', meta: 30, unidade: '%', sentido: 'maior_melhor', indicador_codigo: 'P02.E.03' }]
    const { container } = abrir('metas')
    await waitFor(() => expect(container.querySelectorAll('[data-resultado-chave]').length).toBeGreaterThan(3))
    const linhas = container.querySelectorAll('[data-resultado-chave]').length
    // Fora as lacunas do próprio texto do resultado (`data-em-branco`).
    expect(screen.getAllByText('meta a definir').filter((e) => !e.hasAttribute('data-em-branco'))).toHaveLength(linhas - 1)
    fireEvent.click(screen.getByRole('button', { name: /Definir: conversão de orçamentos/ }))
    fireEvent.change(gaveta().getByLabelText('Meta'), { target: { value: '35' } })
    escreverMotivo()
    gravar()
    await waitFor(() =>
      expect(gravacoes('administracao_definir_meta_okr')[0]?.argumentos).toMatchObject({ p_painel: 2, p_trecho: 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)', p_meta: 35, p_unidade: '%' }),
    )
  })

  it('se a leitura das metas falha, não diz que estão em branco', async () => {
    banco.erros.okr_metas = { code: '500', message: 'x' }
    const { container } = abrir('metas')
    await waitFor(() => expect(container.querySelector('[data-vazio="erro"]')).toBeTruthy())
    expect(screen.queryByText('meta a definir')).toBeNull()
  })

  it('meta do Champions é só leitura; meta em branco grava nulo, nunca zero', async () => {
    banco.respostas.administracao_metas = [
      { indicador_codigo: 'P02.E.01', nome: 'Vendas', unidade: 'BRL', sentido: 'maior_melhor', valor: 5, origem: 'champions', editavel: false, ...SEM_MUDANCA },
      { indicador_codigo: 'P02.E.02', nome: 'Prazo', unidade: 'h', sentido: 'menor_melhor', valor: 8, origem: 'painel', editavel: true, ...SEM_MUDANCA },
    ]
    const { container } = abrir('metas')
    fireEvent.click(screen.getByRole('button', { name: 'Indicadores' }))
    expect(await screen.findByText('vem do Champions')).toBeTruthy()
    expect(within(container.querySelector('[data-meta="P02.E.01"]') as HTMLElement).queryByRole('button')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Definir: Prazo' }))
    fireEvent.change(gaveta().getByLabelText('Meta (h)'), { target: { value: '' } })
    escreverMotivo()
    gravar()
    await waitFor(() => expect(gravacoes('admin_definir_meta')[0]?.argumentos).toMatchObject({ p_valor: null, p_tipo: 'kpi' }))
  })

  it('o desenvolvedor não lê meta nenhuma', () => {
    const { container } = abrir('metas', 'dev')
    expect(container.querySelector('[data-vazio="sem-permissao"]')).toBeTruthy()
    expect(gravacoes('administracao_metas')).toHaveLength(0)
    expect(gravacoes('okr_metas')).toHaveLength(0)
  })

  it('só oferece período atual ou futuro', () => {
    const ids = periodosDeMeta(new Date('2026-12-31T23:30:00-03:00')).map((p) => p.id)
    expect(ids).toEqual(['2026-T4', '2027-T1', '2027-T2', '2027-T3', '2026-12', '2027-01', '2027-02', '2027-03', '2026', '2027'])
  })
})

describe('alertas', () => {
  it('segurança física diz que avisa desde o primeiro dia; promover manda a decisão com o motivo', async () => {
    banco.respostas.administracao_alertas = [regra(), regra({ codigo: 'A-P01-G0-02', nome: 'Segurança', seguranca_fisica: true, fase: 'liberada' })]
    abrir('alertas')
    expect(await screen.findByText('WhatsApp desde o primeiro dia')).toBeTruthy()
    expect(screen.getByText('2 regras neste painel')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Promover: Regra fictícia' }))
    escreverMotivo('acertou 9 de 10')
    gravar('Promover')
    await waitFor(() => expect(gravacoes('decidir_silencio')[0]?.argumentos).toEqual({ p_regra: 'A-P01-G0-01', p_decisao: 'liberada', p_motivo: 'acertou 9 de 10' }))
  })

  it('limite que é regra confirmada avisa antes de mudar', async () => {
    banco.respostas.administracao_alertas = [regra()]
    abrir('alertas')
    fireEvent.click(await screen.findByRole('button', { name: /Ajustar o limite de Regra/ }))
    expect(gaveta().getByRole('note').textContent).toContain('regra confirmada')
  })

  it('o desenvolvedor ajusta limite, mas não promove', async () => {
    banco.respostas.administracao_alertas = [regra({ disparos: null })]
    abrir('alertas', 'dev')
    expect(await screen.findByRole('button', { name: /Ajustar o limite/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Promover/ })).toBeNull()
  })

  it('o acerto não inventa: sem apuração diz que não há', () => {
    expect(acerto({ disparos: null, confirmados: null, com_desfecho: null })).toBeNull()
    expect(acerto({ disparos: 0, confirmados: 0, com_desfecho: 0 })).toBe('nenhum disparo até agora')
    expect(acerto({ disparos: 1, confirmados: 0, com_desfecho: 0 })).toBe('1 disparo; nenhum apurado ainda')
    expect(acerto({ disparos: 12, confirmados: 9, com_desfecho: 10 })).toBe('12 disparos; 9 de 10 apurados se confirmaram')
  })
})

describe('quem recebe', () => {
  beforeEach(() => {
    banco.respostas.administracao_grupos_de_aviso = [
      { grupo: 'erro_integracao', regras: 1, regras_na_hora: 1, dono_alcancavel: true },
      { grupo: 'risco_furto', regras: 50, regras_na_hora: 23, dono_alcancavel: true },
    ]
    banco.respostas.administracao_destinatarios = [
      { id: 'd-1', regra_codigo: null, regra_nome: null, grupo: 'erro_integracao', pessoa_id: null, pessoa_nome: null, papel: 'ti', canal: 'whatsapp', modo: 'imediato', ordem: 1, escalona_apos_min: null, ativo: true, resolvido: false },
    ]
  })

  it('marca em vermelho o grupo que não chega a ninguém e avisa o que cai no dono', async () => {
    const { container } = abrir('destinatarios')
    await screen.findByText('não chega a ninguém')
    expect(container.querySelector('[data-grupo="erro_integracao"] [data-tom="critico"]')).toBeTruthy()
    expect(within(container.querySelector('[data-grupo="risco_furto"]') as HTMLElement).getByText('sem cadastro: vai só ao dono')).toBeTruthy()
    expect(container.textContent).not.toMatch(/@|\(\d{2}\)/)
  })

  it('sem cadastro e com o dono sem vínculo no DP, diz que não chega', async () => {
    banco.respostas.administracao_grupos_de_aviso = [{ grupo: 'risco_furto', regras: 50, regras_na_hora: 23, dono_alcancavel: false }]
    const { container } = abrir('destinatarios')
    await screen.findByText(/o dono ainda não tem vínculo no DP/)
    expect(container.querySelector('[data-grupo="risco_furto"] [data-tom="critico"]')).toBeTruthy()
  })

  it('se não consegue ler quem recebe, não diz que o grupo está sem cadastro', async () => {
    banco.erros.administracao_destinatarios = { code: '500', message: 'x' }
    const { container } = abrir('destinatarios')
    await waitFor(() => expect(container.querySelector('[data-vazio="erro"]')).toBeTruthy())
    expect(screen.queryByText('sem cadastro: vai só ao dono')).toBeNull()
  })

  it('escolhe o setor do RH e avisa quando o papel ainda não tem pessoa', async () => {
    banco.respostas.administracao_papeis = [
      { papel: 'coordenador_rh', setor_id: null, setor_nome: null, pessoa_nome: null },
      { papel: 'ti', setor_id: 's-2', setor_nome: 'Tecnologia', pessoa_nome: 'Pessoa Fictícia' },
    ]
    banco.respostas.administracao_opcoes = [{ tipo: 'setor', id: 's-1', nome: 'Recursos Humanos', escala: null }]
    const { container } = abrir('destinatarios')
    await screen.findByText('Tecnologia · Pessoa Fictícia')
    expect(container.querySelector('[data-papel="coordenador_rh"] [data-tom="critico"]')).toBeTruthy()
    expect(container.querySelector('[data-papel="ti"] [data-tom="critico"]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Escolher setor: Coordenador de RH' }))
    escreverMotivo()
    gravar()
    expect((await gaveta().findByRole('alert')).textContent).toBe('Escolha o setor.')
    fireEvent.change(gaveta().getByLabelText('Setor'), { target: { value: 's-1' } })
    gravar()
    await waitFor(() => expect(gravacoes('administracao_definir_papel')[0]?.argumentos).toEqual({ p_papel: 'coordenador_rh', p_setor: 's-1', p_motivo: 'motivo do teste' }))
  })

  it('na hora por e-mail é recusado; substituto leva o tempo de espera', async () => {
    abrir('destinatarios')
    fireEvent.click(await screen.findByRole('button', { name: 'Incluir em Risco de furto' }))
    escreverMotivo()
    fireEvent.change(gaveta().getByLabelText('Canal'), { target: { value: 'email' } })
    gravar()
    expect((await gaveta().findByRole('alert')).textContent).toContain('só sai por WhatsApp')
    fireEvent.change(gaveta().getByLabelText('Canal'), { target: { value: 'whatsapp' } })
    fireEvent.change(gaveta().getByLabelText('Ordem'), { target: { value: '2' } })
    gravar()
    await waitFor(() =>
      expect(gravacoes('admin_definir_destinatario')[0]?.argumentos.p_destinatario).toEqual({
        regra_codigo: null, grupo: 'risco_furto', pessoa_id: null, papel: 'dono', canal: 'whatsapp', modo: 'imediato', ordem: 2, escalona_apos_min: 10, ativo: true,
      }),
    )
  })
})

describe('tempo fora', () => {
  const opcoes = [
    { tipo: 'setor', id: 's-1', nome: 'Gravação', escala: null },
    { tipo: 'pessoa', id: 'p-1', nome: 'Pessoa Fictícia', escala: null },
  ]

  it('sem cadastro do DP explica o que falta e não oferece botão', async () => {
    abrir('tempo-fora')
    expect(await screen.findByText(/ainda não chegaram do Departamento Pessoal/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Incluir regra' })).toBeNull()
  })

  it('com as chaves desligadas "onde esteve" fica travado e vai falso; banheiro é recusado', async () => {
    banco.respostas.administracao_opcoes = opcoes
    banco.respostas.administracao_chaves = [chave({ ligada: true }), chave({ codigo: 'tempo_fora_por_pessoa' })]
    abrir('tempo-fora')
    expect(await screen.findByText('escala não cadastrada (usando 08h–18h)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Incluir regra' }))
    expect((gaveta().getByLabelText('Detalhe "onde esteve"') as HTMLSelectElement).disabled).toBe(true)
    fireEvent.change(gaveta().getByLabelText('Setor'), { target: { value: 's-1' } })
    fireEvent.change(gaveta().getByLabelText('Zonas de trabalho válidas'), { target: { value: 'Bancada, Vestiário' } })
    escreverMotivo()
    gravar()
    expect((await gaveta().findByRole('alert')).textContent).toContain('nunca são zona')
    fireEvent.change(gaveta().getByLabelText('Zonas de trabalho válidas'), { target: { value: 'Bancada' } })
    fireEvent.change(gaveta().getByLabelText('Pausas previstas'), { target: { value: '10:00-10:15' } })
    fireEvent.click(gaveta().getByLabelText('Coletor'))
    fireEvent.click(gaveta().getByLabelText('Jornada'))
    fireEvent.click(gaveta().getByLabelText('Leitura de coletor'))
    gravar()
    await waitFor(() =>
      expect(gravacoes('admin_definir_regra_posto')[0]?.argumentos.p_regra).toMatchObject({
        setor_id: 's-1', cargo_id: null, sinais_em_posto: ['coletor'], zonas_validas: ['Bancada'], pausas_previstas: [{ inicio: '10:00', fim: '10:15' }], detalhe_onde_esteve: false, trilhas: ['jornada', 'leitura_coletor'],
      }),
    )
  })

  it('na exceção, campo em branco herda (vai nulo)', async () => {
    banco.respostas.administracao_opcoes = opcoes
    abrir('tempo-fora')
    fireEvent.click(await screen.findByRole('button', { name: 'Incluir exceção' }))
    // Trilha é da função, não da pessoa.
    expect(gaveta().queryByLabelText('Jornada')).toBeNull()
    fireEvent.change(gaveta().getByLabelText('Pessoa'), { target: { value: 'p-1' } })
    escreverMotivo()
    gravar()
    await waitFor(() =>
      expect(gravacoes('admin_definir_excecao_pessoa')[0]?.argumentos.p_excecao).toMatchObject({ pessoa_id: 'p-1', sinais_em_posto: null, zonas_validas: null, quem_ve: null, tolerancia_saida_curta_min: null, motivo: 'motivo do teste' }),
    )
  })

  it('lê e escreve pausas e zonas', () => {
    expect(escreverPausas(lerPausas('10:00 - 10:15, 15:00-15:15'))).toBe('10:00-10:15, 15:00-15:15')
    for (const errada of ['10h às 11h', '25:00-26:00', '11:00-10:00']) expect(() => lerPausas(errada)).toThrow()
    expect(lerZonas(' Bancada , , Doca ')).toEqual(['Bancada', 'Doca'])
    expect(() => lerZonas('Banheiro 2')).toThrow()
  })
})

describe('usuários', () => {
  it('não há botão de criar, convidar ou excluir; Rentabilidade e margem travadas sem a marca', async () => {
    banco.respostas.admin_usuarios = [usuario()]
    abrir('usuarios')
    const rentabilidade = await screen.findByRole('button', { name: 'Rentabilidade' })
    expect((rentabilidade as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Margem' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.queryByRole('button', { name: /criar|convidar|excluir|novo/i })).toBeNull()
    expect(screen.getByText(/nasce no Departamento Pessoal/)).toBeTruthy()
  })

  it('liberar e retirar painel chamam a função certa', async () => {
    banco.respostas.admin_usuarios = [usuario()]
    abrir('usuarios')
    fireEvent.click(await screen.findByRole('button', { name: 'Estoque' }))
    escreverMotivo()
    gravar('Liberar')
    await waitFor(() => expect(gravacoes('admin_liberar_painel')[0]?.argumentos).toEqual({ p_usuario: 'u-1', p_painel: 6, p_motivo: 'motivo do teste' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    fireEvent.click(screen.getByRole('button', { name: /^Gravação/ }))
    escreverMotivo()
    gravar('Retirar')
    await waitFor(() => expect(gravacoes('admin_revogar_painel')).toHaveLength(1))
  })

  it('o desenvolvedor só olha; conta desativada não se mexe', async () => {
    banco.respostas.admin_usuarios = [usuario()]
    abrir('usuarios', 'dev')
    expect((await screen.findByRole<HTMLButtonElement>('button', { name: 'Estoque' })).disabled).toBe(true)
    cleanup()
    banco.respostas.admin_usuarios = [usuario({ ativo: false, motivo_inativo: 'desligado' })]
    abrir('usuarios')
    expect((await screen.findByRole<HTMLButtonElement>('button', { name: 'Estoque' })).disabled).toBe(true)
  })
})

describe('chaves jurídicas', () => {
  const preencher = () => {
    for (const [rotulo, valor] of [
      ['Onde está o parecer', 'pasta 1'],
      ['Data do parecer', '2027-01-10'],
      ['Quem assinou o parecer', 'Advogada Fictícia'],
      ['Versão do termo de ciência', 'v1'],
      ['Data do termo', '2027-01-11'],
      ['Código do autenticador', '123456'],
    ] as const)
      fireEvent.change(gaveta().getByLabelText(rotulo), { target: { value: valor } })
  }

  it('sem parecer não liga; com código errado também não; completo liga', async () => {
    banco.respostas.administracao_chaves = [chave()]
    abrir('chaves')
    fireEvent.click(await screen.findByRole('button', { name: /^Ligar/ }))
    escreverMotivo()
    gravar('Ligar')
    expect((await gaveta().findByRole('alert')).textContent).toContain('sem eles a chave não liga')
    preencher()
    banco.codigoCerto = false
    gravar('Ligar')
    await waitFor(() => expect(gaveta().getByRole('alert').textContent).toContain('incorreto'))
    expect(gravacoes('admin_ligar_chave')).toHaveLength(0)
    banco.codigoCerto = true
    gravar('Ligar')
    await waitFor(() => expect(gravacoes('admin_ligar_chave')[0]?.argumentos).toMatchObject({ p_codigo: 'pessoa_onde_esteve', p_parecer_referencia: 'pasta 1', p_termo_ciencia_data: '2027-01-11' }))
  })

  it('conta quem assinou a versão do termo; banco sem a contagem não inventa', async () => {
    banco.respostas.administracao_chaves = [chave({ termo_ciencia_referencia: 'termo-2', assinaram: 12, pessoas: 30 })]
    abrir('chaves')
    expect(await screen.findByText(/Assinaram 12 de 30/)).toBeTruthy()
    cleanup()
    banco.respostas.administracao_chaves = [chave()]
    abrir('chaves')
    await screen.findByText('Detalhe onde esteve')
    expect(screen.queryByText(/Assinaram/)).toBeNull()
  })

  it('desligar não exige motivo; o desenvolvedor vê e não mexe', async () => {
    banco.respostas.administracao_chaves = [chave({ ligada: true })]
    abrir('chaves')
    fireEvent.click(await screen.findByRole('button', { name: /^Desligar/ }))
    gravar('Desligar')
    await waitFor(() => expect(gravacoes('admin_desligar_chave')).toHaveLength(1))
    cleanup()
    abrir('chaves', 'dev')
    expect(await screen.findByText('ligada')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /ligar/i })).toBeNull()
  })
})

describe('histórico', () => {
  const alteracao = (id: number) => ({
    id, tabela: 'config.parametro', registro: 'sessao.inatividade_min', registro_nome: 'Sem uso por quantos minutos', operacao: 'UPDATE', valor_anterior: { valor: 30, atualizado_em: 'a' }, valor_novo: { valor: 45, atualizado_em: 'b' },
    autor_nome: null, autor_perfil: 'master', quando: '2026-12-25T12:00:00Z', motivo: 'reunião',
  })

  it('mostra só o campo que mudou, pagina no banco e volta à primeira página ao filtrar', async () => {
    banco.respostas.administracao_historico = Array.from({ length: 50 }, (_, i) => alteracao(i))
    abrir('historico')
    expect((await screen.findAllByText('valor: 30 → 45')).length).toBe(50)
    fireEvent.click(screen.getByRole('button', { name: 'Mais antigos' }))
    await waitFor(() => expect(gravacoes('administracao_historico').at(-1)?.argumentos).toMatchObject({ p_deslocamento: 50 }))
    fireEvent.change(screen.getByLabelText('Tela'), { target: { value: 'config.chave' } })
    await waitFor(() => expect(gravacoes('administracao_historico').at(-1)?.argumentos).toMatchObject({ p_deslocamento: 0, p_tabela: 'config.chave' }))
    expect(screen.queryByRole('button', { name: /exportar|baixar|copiar|imprimir/i })).toBeNull()
  })

  it('a aba Acessos mostra a tentativa negada', async () => {
    banco.respostas.administracao_acessos = [{ id: 1, usuario_nome: 'Leitora Fictícia', usuario_perfil: 'leitor', quando: '2026-12-25T12:00:00Z', tipo: 'negado', painel: 3, alvo_nome: null, nivel_aal: 'aal2' }]
    abrir('historico')
    fireEvent.click(screen.getByRole('button', { name: 'Acessos' }))
    expect(await screen.findByText('tentou abrir e foi negado Rentabilidade')).toBeTruthy()
  })

  it('compara as duas versões da linha', () => {
    expect(camposMudados({ ligada: false, atualizado_em: 'a' }, { ligada: true, atualizado_em: 'b' })).toEqual([{ campo: 'ligada', antes: 'não', depois: 'sim' }])
    expect(camposMudados({ atendido_em: null, atendido_por: null }, { atendido_em: '2026-12-25T12:20:14+00:00', atendido_por: 'aaaa' })).toEqual([{ campo: 'atendido em', antes: 'em branco', depois: '25/12/2026 09:20' }])
    expect(camposMudados(null, { zonas_validas: ['a', 'b'], motivo: null })).toEqual([{ campo: 'zonas validas', antes: 'em branco', depois: 'a, b' }])
  })
})

describe('campos', () => {
  it('lê número em português e recusa o que não é', () => {
    expect(['1.234,5', '1234.5', '2,15', '', '10'].map(numeroDigitado)).toEqual([1234.5, 1234.5, 2.15, null, 10])
    expect(numeroDigitado('1.2.3')).toBeNaN()
    expect(numeroDigitado('dez')).toBeNaN()
  })

  it('a recusa do banco vira frase, sem texto técnico em inglês', () => {
    expect(textoDaRecusa({ code: '42501', message: 'permission denied for function x' })).toBe('Você não tem permissão para esta mudança. Nada foi gravado.')
    expect(textoDaRecusa({ code: '23505', message: 'duplicate key' })).toContain('Já existe')
    expect(textoDaRecusa({ code: 'XX000', message: 'boom' })).toContain('Não foi possível gravar agora')
  })
})

describe('recuperação do autenticador (etapa 058)', () => {
  it('lista quem espera, avisa a quantidade e registra o atendimento com o motivo', async () => {
    banco.respostas.admin_pedidos_recuperacao = [
      pedido(),
      pedido({ id: 2, usuario_id: 'u-2', nome_exibicao: 'Outro Fictício' }),
      pedido({ id: 3, estado: 'atendido', atendido_por: 'eu', atendido_em: '2026-12-29T11:00:00Z' }),
    ]
    abrir('recuperacao')
    expect(await screen.findByText('2 pessoas esperam atendimento.')).toBeTruthy()
    expect(banco.chamadas[0]).toEqual({ funcao: 'admin_pedidos_recuperacao', argumentos: { p_limite: POR_PAGINA, p_deslocamento: 0 } })

    const botoes = screen.getAllByRole('button', { name: 'Registrar atendimento' })
    expect(botoes).toHaveLength(2)
    fireEvent.click(botoes[1] as HTMLElement)
    escreverMotivo('confirmei por telefone')
    gravar('Registrar')
    await waitFor(() =>
      expect(gravacoes('admin_registrar_troca_autenticador')).toEqual([
        { funcao: 'admin_registrar_troca_autenticador', argumentos: { p_usuario: 'u-2', p_motivo: 'confirmei por telefone' } },
      ]),
    )
  })

  it('quem ficou com a lista antiga e atende de novo lê o motivo da recusa', async () => {
    banco.respostas.admin_pedidos_recuperacao = [pedido()]
    banco.erros.admin_registrar_troca_autenticador = { code: '22023', message: 'este pedido já foi atendido' }
    abrir('recuperacao')
    fireEvent.click(await screen.findByRole('button', { name: 'Registrar atendimento' }))
    escreverMotivo('confirmei por telefone')
    gravar('Registrar')
    expect((await screen.findByRole('alert')).textContent).toBe('Não gravado: este pedido já foi atendido.')
  })

  it('pedido já atendido não tem botão e mostra quem atendeu', async () => {
    banco.respostas.admin_pedidos_recuperacao = [
      pedido({ estado: 'atendido', atendido_por: 'eu', atendido_em: '2026-12-29T11:00:00Z' }),
    ]
    abrir('recuperacao')
    expect(await screen.findByText('atendido')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Registrar atendimento' })).not.toBeTruthy()
    expect(screen.queryByRole('status')).not.toBeTruthy()
  })

  it('fila vazia diz que não há pedido', async () => {
    abrir('recuperacao')
    expect(await screen.findByText(/nenhum pedido de troca do autenticador/)).toBeTruthy()
  })

  it('a segunda página pede o deslocamento certo ao banco', async () => {
    banco.respostas.admin_pedidos_recuperacao = Array.from({ length: POR_PAGINA }, (_, i) => pedido({ id: i + 1, usuario_id: `u-${i + 1}` }))
    abrir('recuperacao')
    fireEvent.click(await screen.findByRole('button', { name: 'Mais antigos' }))
    await waitFor(() =>
      expect(gravacoes('admin_pedidos_recuperacao').at(-1)).toEqual({
        funcao: 'admin_pedidos_recuperacao',
        argumentos: { p_limite: POR_PAGINA, p_deslocamento: POR_PAGINA },
      }),
    )
  })

  it('o leitor sem permissão vê o recado, não a lista', async () => {
    banco.erros.admin_pedidos_recuperacao = { code: '42501', message: 'permission denied' }
    abrir('recuperacao', 'leitor')
    expect(await screen.findByText('você não tem acesso a este conteúdo')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Registrar atendimento' })).not.toBeTruthy()
  })
})

describe('tempo fora', () => {
  const regraPosto = {
    id: 'r1',
    setor_id: 's1',
    setor_nome: 'Setor Fictício',
    cargo_id: null,
    cargo_nome: 'Auxiliar',
    trilhas: ['jornada', 'entrega'],
    vigente_de: '2026-12-01',
    vigente_ate: null,
    sinais_em_posto: null,
    tolerancia_saida_curta_min: null,
    pausas_previstas: null,
    zonas_validas: null,
    alerta_apos_min: null,
    quem_ve: null,
    efetivo_minimo: null,
    detalhe_onde_esteve: null,
  }
  const excecaoPessoa = {
    id: 'e1',
    pessoa_id: 'p1',
    pessoa_nome: 'Pessoa Fictícia',
    motivo: 'acordo',
    vigente_de: null,
    vigente_ate: null,
    alerta_apos_min: null,
    detalhe_onde_esteve: null,
    pausas_previstas: null,
    quem_ve: null,
    sinais_em_posto: null,
    tolerancia_saida_curta_min: null,
    zonas_validas: null,
  }

  beforeEach(() => {
    banco.respostas.administracao_regras_posto = [regraPosto]
    banco.respostas.administracao_opcoes = [
      { id: 's1', nome: 'Setor Fictício', tipo: 'setor', escala: '08h–18h' },
      { id: 'c1', nome: 'Auxiliar', tipo: 'cargo', escala: '' },
      { id: 'p1', nome: 'Pessoa Fictícia', tipo: 'pessoa', escala: '' },
    ]
    banco.respostas.administracao_excecoes = [excecaoPessoa]
    banco.respostas.administracao_chaves = []
  })

  it('L15 - trilhas da linha do dia por função: o dono marca no setor, a regra aparece resumida e a exceção da pessoa não tem trilhas', async () => {
    abrir('tempo-fora')
    await screen.findByText(/trilhas: Jornada, Entrega/)
    expect(screen.getByText('Setor Fictício · Auxiliar')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Incluir regra' }))
    expect(gaveta().getByRole('checkbox', { name: 'Tarefa' })).toBeTruthy()
    fireEvent.change(gaveta().getByLabelText('Setor'), { target: { value: 's1' } })
    fireEvent.click(gaveta().getByRole('checkbox', { name: 'Jornada' }))
    fireEvent.click(gaveta().getByRole('checkbox', { name: 'Entrega' }))
    fireEvent.click(gaveta().getByRole('checkbox', { name: 'Tarefa' }))
    escreverMotivo()
    gravar()
    await waitFor(() => expect(gravacoes('admin_definir_regra_posto')).toHaveLength(1))
    const args = gravacoes('admin_definir_regra_posto')[0]?.argumentos
    expect((args?.p_regra as { trilhas: string[]; setor_id: string }).trilhas).toEqual(['jornada', 'entrega', 'tarefa'])
    expect((args?.p_regra as { setor_id: string }).setor_id).toBe('s1')
    expect(args?.p_motivo).toBe('motivo do teste')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    fireEvent.click(screen.getByRole('button', { name: /Mudar.*Pessoa Fictícia/ }))
    expect(gaveta().getByText('Exceção para uma pessoa')).toBeTruthy()
    expect(gaveta().queryByText('Trilhas do dia')).toBeNull()
    expect(gaveta().getByText('Exceção para uma pessoa')).toBeTruthy()
    expect(gaveta().queryByText(/Trilhas do dia/)).toBeNull()
  })
})