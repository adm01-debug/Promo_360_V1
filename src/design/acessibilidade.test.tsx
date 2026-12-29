// Verificação automática de acessibilidade em cada componente da F1, em cada estado, nos dois temas.
// O jsdom não calcula cor: o contraste é conferido por scripts/conferir-contraste.ts.
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { axe } from 'vitest-axe'
import { TrilhoLateral } from '../casca/TrilhoLateral'
import { Topo } from '../casca/Topo'
import { PAINEIS } from '../paineis/fichas'
import { BarraEtapas } from './BarraEtapas'
import { CartaoNumero } from './CartaoNumero'
import { Cascata } from './Cascata'
import { ComparacaoLadoALado } from './ComparacaoLadoALado'
import { Esqueleto } from './Esqueleto'
import { ESTADOS_DO_DADO, type Tom } from './estado'
import { EstadoVazio } from './EstadoVazio'
import { FaixaPrevisao } from './FaixaPrevisao'
import { Fundo } from './Fundo'
import { Gaveta } from './Gaveta'
import { LinhaDoDia } from './LinhaDoDia'
import { LinhaDoPedido } from './LinhaDoPedido'
import { ListaAtencao } from './ListaAtencao'
import { MapaCalor } from './MapaCalor'
import { MigalhasNivel } from './MigalhasNivel'
import { Pilula } from './Pilula'
import { SeletorEmpresa } from './SeletorEmpresa'
import { SeletorPeriodo } from './SeletorPeriodo'
import { SeloOrigem } from './SeloOrigem'
import { Semaforo } from './Semaforo'
import { Superficie } from './Superficie'
import { TabelaIndicadores } from './TabelaIndicadores'
import { Tendencia } from './Tendencia'
import { TIPOS_DE_VAZIO } from './textosDeEstado'

const origem = { fonte: 'Sistema A', atualizadoEm: '2026-12-23T16:00:00Z', referenciaAbrir: 'https://sistema-a.exemplo.invalid/' }
const serie = [1, 2, null, 4, 5].map((valor, i) => ({ data: `2026-12-0${i + 1}`, valor }))
const TONS: Tom[] = ['neutro', 'cinza', 'ok', 'ambar', 'critico', 'destaque']
const nada = () => {}

/** Uma cena por componente, com todos os estados dele lado a lado. */
const CENAS: Record<string, ReactElement> = {
  'Fundo e Superficie': (
    <>
      <Fundo />
      <Superficie>vidro</Superficie>
      <Superficie nivel="solida">sólida</Superficie>
      <Superficie nivel="relevo">relevo</Superficie>
    </>
  ),
  Pilula: (
    <>
      {TONS.map((tom) => (
        <Pilula key={tom} tom={tom} icone="info">{`tom ${tom}`}</Pilula>
      ))}
    </>
  ),
  Semaforo: (
    <>
      <Semaforo cor="verde" />
      <Semaforo cor="amarelo" rotulo="fila alta" desde="2026-12-23T10:00:00Z" />
      <Semaforo cor="vermelho" />
      <Semaforo />
      <Semaforo cor="vermelho" compacto />
    </>
  ),
  SeloOrigem: (
    <>
      <SeloOrigem />
      <SeloOrigem fonte="Sistema A" />
      <SeloOrigem {...origem} limiteEmMinutos={1} />
    </>
  ),
  'EstadoVazio e Esqueleto': (
    <>
      {TIPOS_DE_VAZIO.map((tipo) => (
        <EstadoVazio key={tipo} tipo={tipo} acao={tipo === 'erro' ? { aoAcionar: nada } : undefined} />
      ))}
      <EstadoVazio tipo="carregando" />
      <Esqueleto forma="linha" />
      <Esqueleto forma="numero" />
      <Esqueleto forma="cartao" />
    </>
  ),
  CartaoNumero: (
    <>
      {ESTADOS_DO_DADO.map((estado) => (
        <CartaoNumero
          key={estado}
          codigo={`P00.E.${estado}`}
          rotulo={`Indicador ${estado}`}
          valor={1234}
          formato="inteiro"
          estado={estado}
          meta="sua-meta"
          mediana={1000}
          comparacao={{ valor: 14, rotulo: 'contra o mês anterior', sentido: 'maior-melhor' }}
          origem={origem}
          aoAbrir={nada}
          miniatura={<Tendencia rotulo={`Série ${estado}`} pontos={serie} variante="barras" />}
        />
      ))}
    </>
  ),
  Tendencia: (
    <>
      <Tendencia rotulo="Série em linha" pontos={serie} />
      <Tendencia rotulo="Série em barras" pontos={serie} variante="barras" />
      <Tendencia rotulo="Série curta" pontos={serie.slice(0, 1)} minimoDePontos={3} />
    </>
  ),
  FaixaPrevisao: (
    <>
      {ESTADOS_DO_DADO.map((estado) => (
        <FaixaPrevisao
          key={estado}
          codigo="PRV-00"
          rotulo={`Previsão ${estado}`}
          maisProvavel={120}
          faixa={{ minimo: 100, maximo: 150 }}
          fato={80}
          estimado={40}
          selo="estimativa-simples"
          erroMedio={null}
          previstaEm="2026-12-23T12:00:00Z"
          formato="inteiro"
          estado={estado}
          origem={origem}
          aoAbrirConfianca={nada}
        />
      ))}
    </>
  ),
  TabelaIndicadores: (
    <>
      <TabelaIndicadores
        titulo="Família de demonstração"
        aoAbrir={nada}
        linhas={[
          { codigo: 'P00.F1.I01', nome: 'Indicador A', definicao: 'definição', valor: 10, formato: 'inteiro', estado: 'ok', meta: 'sua-meta', tendencia: serie, origem },
          { codigo: 'P00.F1.I02', nome: 'Indicador B', valor: null, formato: 'inteiro', estado: 'aguardando-implantacao' },
        ]}
      />
      <TabelaIndicadores titulo="Tabela sem acesso" linhas={[]} estado="sem-permissao" />
    </>
  ),
  ListaAtencao: (
    <>
      <ListaAtencao
        itens={[
          { id: 'a', causa: 'a', titulo: 'Item A', detalhe: 'detalhe', area: 'Área A', gravidade: 'critica', desde: '2026-12-23T12:00:00Z', referenciaAbrir: origem.referenciaAbrir },
          { id: 'b', causa: 'b', titulo: 'Item B', detalhe: 'detalhe', area: 'Área B', gravidade: 'informativa', desde: null },
        ]}
        aoVerAlertas={nada}
      />
    </>
  ),
  'ListaAtencao vazia': <ListaAtencao itens={[]} avaliadoEm="2026-12-23T12:00:00Z" agora={new Date('2026-12-23T12:01:00Z')} />,
  'ListaAtencao sem avaliação': <ListaAtencao itens={[]} />,
  'Gaveta aberta': (
    <Gaveta aberta titulo="Detalhe de demonstração" subtitulo="subtítulo" aoFechar={nada} rodape={<button type="button">ação</button>}>
      <p>conteúdo</p>
    </Gaveta>
  ),
  'Gaveta sem permissão': <Gaveta aberta titulo="Detalhe reservado" aoFechar={nada} estado="sem-permissao" />,
  BarraEtapas: (
    <BarraEtapas
      rotulo="Jornada de demonstração"
      etapas={[
        { nome: 'Etapa A', quantidade: 5, valor: 5000, diasParados: 1, gargalo: false, estado: 'ok' },
        { nome: 'Etapa B', quantidade: 9, valor: 9000, diasParados: 4, gargalo: true, estado: 'ok' },
        { nome: 'Etapa C', quantidade: null, valor: null, diasParados: null, gargalo: false, estado: 'aguardando-implantacao' },
      ]}
    />
  ),
  Cascata: (
    <>
      <Cascata
        rotulo="Cascata completa"
        estadoDaMargem="fechada"
        passos={[
          { rotulo: 'Preço de lista', valor: 1000, tipo: 'inicio' },
          { rotulo: 'Custo', valor: 600, tipo: 'reducao' },
          { rotulo: 'Margem', valor: 400, tipo: 'total' },
        ]}
      />
      <Cascata
        rotulo="Cascata com buraco"
        estadoDaMargem="provisoria"
        passos={[
          { rotulo: 'Preço de lista', valor: 1000, tipo: 'inicio' },
          { rotulo: 'Custo', valor: null, tipo: 'reducao' },
          { rotulo: 'Margem', valor: 400, tipo: 'total' },
        ]}
      />
    </>
  ),
  MapaCalor: (
    <MapaCalor
      rotulo="Mapa de demonstração"
      linhas={['Linha A', 'Linha B']}
      colunas={['Coluna 1', 'Coluna 2', 'Coluna 3']}
      celulas={[
        [0, 5, 10],
        [null, 7, 2],
      ]}
    />
  ),
  LinhaDoDia: (
    <>
      <LinhaDoDia
        rotulo="Linha do dia de demonstração"
        escala={null}
        explicado={null}
        aoAbrir={nada}
        trilhas={[
          {
            nome: 'Trilha A',
            fonte: 'Sistema A',
            trechos: [
              { inicio: '08:00', fim: '10:00', estado: 'ativo' },
              { inicio: '10:00', fim: '11:00', estado: 'parado' },
              { inicio: '11:00', fim: '12:00', estado: 'fora_previsto' },
              { inicio: '12:00', fim: '13:00', estado: 'sem_dado' },
            ],
          },
          { nome: 'Trilha B', fonte: 'Sistema B', indisponivel: true, trechos: [] },
        ]}
      />
      <LinhaDoDia rotulo="Linha sem acesso" escala={null} explicado={null} trilhas={[]} estado="sem-permissao" />
    </>
  ),
  LinhaDoPedido: (
    <LinhaDoPedido
      rotulo="Linha do pedido de demonstração"
      aoAbrir={nada}
      etapas={[
        { nome: 'Etapa A', trabalhado: 90, espera: 200, voltas: 1, estado: 'ok' },
        { nome: 'Etapa B', trabalhado: null, espera: null, voltas: null, estado: 'ok' },
      ]}
    />
  ),
  ComparacaoLadoALado: (
    <>
      <ComparacaoLadoALado
        indicador={{ codigo: 'P00.F1.I01', nome: 'Indicador comparado', sentido: 'maior-melhor' }}
        grupo={{ nome: 'Grupo A', tamanho: 12, amostra: 200 }}
        pessoas={[
          { id: 'p1', nome: 'Pessoa A', valor: 10, posicao: 1, faixa: null },
          { id: 'p2', nome: 'Pessoa B', valor: null, posicao: null, faixa: null },
        ]}
        media={8}
        melhor={10}
        formato="inteiro"
        estado="ok"
        origem={origem}
      />
      <ComparacaoLadoALado
        indicador={{ codigo: 'P00.F1.I02', nome: 'Indicador em grupo pequeno', sentido: 'neutro' }}
        grupo={{ nome: 'Grupo B', tamanho: 3, amostra: 10 }}
        pessoas={[
          { id: 'p1', nome: 'Pessoa A', valor: 10, posicao: 1, faixa: null },
          { id: 'p2', nome: 'Pessoa B', valor: 7, posicao: 2, faixa: null },
        ]}
        media={8}
        melhor={10}
        formato="inteiro"
        estado="ok"
      />
    </>
  ),
  'Seletores e migalhas': (
    <>
      <SeletorEmpresa valor="todas" todas="todas" aoMudar={nada} />
      <SeletorEmpresa valor="e1" todas="todas" empresas={[{ id: 'e1', nome: 'Empresa A' }]} aoMudar={nada} />
      <SeletorPeriodo valor="a" opcoes={[{ id: 'a', rotulo: 'Período A' }]} aoMudar={nada} />
      <MigalhasNivel empresa="Todas as empresas" setor="Setor A" pessoa="Pessoa A" aoSubir={nada} />
    </>
  ),
  'TrilhoLateral aberto': (
    <MemoryRouter initialEntries={['/painel/gravacao']}>
      <TrilhoLateral permissoes={{ perfil: 'master', paineis: PAINEIS.map((p) => p.n), dadosSensiveis: [], podeAdministrar: true, ativo: true }} mostrarCatalogo email="pessoa@exemplo.com" semaforos={{ gravacao: 'amarelo' }} />
    </MemoryRouter>
  ),
  'TrilhoLateral recolhido': (
    <MemoryRouter initialEntries={['/painel/gravacao']}>
      <TrilhoLateral permissoes={{ perfil: 'master', paineis: PAINEIS.map((p) => p.n), dadosSensiveis: [], podeAdministrar: true, ativo: true }} recolhido />
    </MemoryRouter>
  ),
  'TrilhoLateral carregando e com erro': (
    <MemoryRouter>
      <TrilhoLateral permissoes={{ perfil: null, paineis: [], dadosSensiveis: [], podeAdministrar: false, ativo: true }} estado="carregando" />
    </MemoryRouter>
  ),
  Topo: (
    <MemoryRouter initialEntries={['/painel/pessoas?setor=Setor%20A&pessoa=Pessoa%20A']}>
      <Topo trilhoRecolhido={false} aoAlternarTrilho={nada} paineis={PAINEIS} />
    </MemoryRouter>
  ),
}

describe('acessibilidade do sistema de design', () => {
  afterEach(() => {
    cleanup()
    delete document.documentElement.dataset.tema
  })

  for (const tema of ['claro', 'escuro'] as const) {
    describe(`tema ${tema}`, () => {
      it.each(Object.entries(CENAS))('%s: zero violação', async (_nome, cena) => {
        document.documentElement.dataset.tema = tema
        render(<main>{cena}</main>)
        const resultado = await axe(document.body, {
          // "região" exige a página inteira montada; aqui cada cena é um pedaço dela.
          // O contraste não é medido aqui (o jsdom não desenha): quem mede é scripts/conferir-contraste.ts.
          rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
        })
        expect(resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html).join(' | ')})`)).toEqual([])
      })
    })
  }

  it('cobre os componentes da seção 3.5 da espinha', () => {
    const nomes = Object.keys(CENAS).join(' ')
    for (const componente of [
      'CartaoNumero', 'Semaforo', 'Pilula', 'FaixaPrevisao', 'ListaAtencao', 'TabelaIndicadores', 'LinhaDoDia',
      'LinhaDoPedido', 'Cascata', 'BarraEtapas', 'MapaCalor', 'Tendencia', 'ComparacaoLadoALado', 'SeloOrigem',
      'EstadoVazio', 'Gaveta', 'Seletores', 'migalhas',
    ]) {
      expect(nomes, componente).toContain(componente)
    }
  })
})
