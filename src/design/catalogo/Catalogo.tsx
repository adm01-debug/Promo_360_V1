// Catálogo interno de componentes (/dev/componentes): cada componente da seção 3.5 da espinha,
// em cada estado, sem nenhum dado de negócio. Só existe em desenvolvimento; fora do pacote principal.
import { useState, type ReactNode } from 'react'
import { Aviso } from '../Aviso'
import { Campo } from '../Campo'
import { BarraEtapas } from '../BarraEtapas'
import { CartaoNumero } from '../CartaoNumero'
import { Cascata } from '../Cascata'
import { ComparacaoLadoALado } from '../ComparacaoLadoALado'
import { Esqueleto } from '../Esqueleto'
import { ESTADOS_DO_DADO, type CorDoSemaforo, type EstadoDoDado, type Tom } from '../estado'
import { EstadoVazio } from '../EstadoVazio'
import { FaixaPrevisao } from '../FaixaPrevisao'
import { formatar } from '../formato'
import { Fundo } from '../Fundo'
import { Gaveta } from '../Gaveta'
import { Icone } from '../Icone'
import { NOMES_DE_ICONE } from '../icones'
import { LinhaDoDia } from '../LinhaDoDia'
import { LinhaDoPedido } from '../LinhaDoPedido'
import { ListaAtencao } from '../ListaAtencao'
import { MapaCalor } from '../MapaCalor'
import { MigalhasNivel, type NivelDaMigalha } from '../MigalhasNivel'
import { Pilula } from '../Pilula'
import { SeletorEmpresa } from '../SeletorEmpresa'
import { SeletorPeriodo } from '../SeletorPeriodo'
import { SeloOrigem } from '../SeloOrigem'
import { Semaforo } from '../Semaforo'
import { Superficie } from '../Superficie'
import { TabelaIndicadores } from '../TabelaIndicadores'
import { aplicarTema, aplicarVidro } from '../tema'
import { Tendencia } from '../Tendencia'
import { SUA_META, TIPOS_DE_VAZIO, contaAPartirDe, type SeloDePrevisao } from '../textosDeEstado'
import { Escala } from './Escala'
import { useTituloDaPagina } from '../../useTituloDaPagina'
import { useTema, useVidro } from '../useAparencia'
import {
  AGORA_DA_DEMONSTRACAO,
  AVALIADO_HA_POUCO,
  EMPRESAS_DE_DEMONSTRACAO,
  ESCALA,
  ETAPAS,
  ETAPAS_DO_PEDIDO,
  FAIXA_DE_AVISO,
  ITENS_DE_ATENCAO,
  LINHAS_DE_INDICADOR,
  MAPA,
  ORIGEM_A,
  ORIGEM_VELHA,
  PASSOS_COM_BURACO,
  PASSOS_DA_CASCATA,
  PERIODOS_DE_DEMONSTRACAO,
  PESSOAS,
  PREVISTA_DE_MANHA,
  SERIE_CHEIA,
  SERIE_COM_BURACO,
  SERIE_CURTA,
  SERIE_DE_BARRAS,
  TRILHAS,
} from './demonstracoes'

const TONS: Tom[] = ['neutro', 'cinza', 'ok', 'ambar', 'critico', 'destaque']
const CORES: (CorDoSemaforo | undefined)[] = ['verde', 'amarelo', 'vermelho', 'cinza', undefined]
const SELOS: SeloDePrevisao[] = ['baseada-em-fatos', 'estimativa-simples', 'modelo-testado']

function Secao({ nome, nota, children }: { nome: string; nota: string; children: ReactNode }) {
  const id = nome.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <section id={id} data-componente={nome} aria-labelledby={`titulo-${id}`} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id={`titulo-${id}`} className="text-titulo font-semibold tracking-tight">
          {nome}
        </h2>
        <p className="text-corpo text-suave">{nota}</p>
      </div>
      {children}
    </section>
  )
}

const Legenda = ({ children }: { children: string }) => (
  <p className="text-legenda font-medium uppercase tracking-rotulo text-suave">{children}</p>
)

/** Cartões de número lado a lado, com minigráfico de barras: o molde da tela de entrada. */
function FileiraDeCartoes() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <CartaoNumero
        codigo="P00.E.01"
        rotulo="Indicador de demonstração A"
        legenda="legenda de demonstração"
        valor={1284530}
        formato="moeda-curta"
        estado="ok"
        icone="dinheiro"
        origem={ORIGEM_A}
        miniatura={<Tendencia rotulo="Série de demonstração A" pontos={SERIE_DE_BARRAS} variante="barras" />}
      />
      <CartaoNumero
        codigo="P00.E.02"
        rotulo="Indicador de demonstração B"
        legenda="legenda de demonstração"
        valor={37}
        formato="inteiro"
        estado="ok"
        icone="equipe"
        origem={ORIGEM_A}
        miniatura={<Tendencia rotulo="Série de demonstração B" pontos={SERIE_DE_BARRAS.slice().reverse()} variante="barras" />}
      />
      <CartaoNumero
        codigo="P00.E.03"
        rotulo="Indicador de demonstração C"
        legenda="legenda de demonstração"
        valor={86.4}
        formato="percentual"
        estado="ok"
        icone="relogio"
        origem={ORIGEM_A}
        miniatura={<Tendencia rotulo="Série de demonstração C" pontos={SERIE_DE_BARRAS} variante="barras" />}
      />
      <CartaoNumero
        codigo="P00.E.04"
        rotulo="Indicador de demonstração D"
        legenda="legenda de demonstração"
        valor={null}
        formato="inteiro"
        estado="aguardando-implantacao"
        icone="atencao"
      />
    </div>
  )
}

interface Propriedades {
  /** Perfil dev (`ehDev`, em src/auth/permissoes.ts). A rota só existe em desenvolvimento. */
  podeVer?: boolean
}

export default function Catalogo({ podeVer = true }: Propriedades) {
  const tema = useTema()
  const vidro = useVidro()
  const [gaveta, setGaveta] = useState<EstadoDoDado | null>(null)
  const [empresa, setEmpresa] = useState('todas')
  const [periodo, setPeriodo] = useState('periodo-a')
  const [nivel, setNivel] = useState<NivelDaMigalha>('pessoa')
  useTituloDaPagina('Componentes')

  if (!podeVer) {
    return (
      <main className="mx-auto max-w-leitura p-8">
        <EstadoVazio tipo="sem-permissao" tamanho="pagina" nivel="h1" />
      </main>
    )
  }

  return (
    <div data-catalogo className="min-h-screen">
      <Fundo />
      <p
        role="note"
        className="sticky top-0 z-topo flex items-center justify-center gap-2 bg-texto px-4 py-2 text-center text-legenda font-semibold text-superficie"
      >
        <Icone nome="info" tamanho={16} />
        {FAIXA_DE_AVISO}
      </p>

      <main className="mx-auto flex max-w-conteudo flex-col gap-12 px-8 py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-corpo text-suave">Promo 360 · sistema de design</p>
            <h1 className="text-cabecalho font-semibold tracking-tight">Catálogo de componentes</h1>
            <p className="text-corpo text-suave">Cada componente, em cada estado. Página interna de desenvolvimento.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="botao-leve"
              aria-pressed={vidro === 'desligado'}
              onClick={() => aplicarVidro(vidro === 'desligado' ? 'ligado' : 'desligado')}
            >
              <Icone nome="desempenho" tamanho={16} />
              Modo desempenho
            </button>
            <button
              type="button"
              className="botao"
              aria-pressed={tema === 'escuro'}
              onClick={() => aplicarTema(tema === 'escuro' ? 'claro' : 'escuro')}
            >
              <Icone nome={tema === 'escuro' ? 'sol' : 'lua'} tamanho={16} />
              Tema escuro
            </button>
          </div>
        </header>

        <Secao nome="Escala" nota="Os únicos tamanhos, espaços, raios, sombras, alturas e camadas que as telas usam.">
          <Escala />
        </Secao>

        <Secao nome="Composição" nota="Os componentes juntos, no molde da tela de entrada de um painel.">
          <FileiraDeCartoes />
          <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr_1fr]">
            <ListaAtencao
              itens={ITENS_DE_ATENCAO.slice(0, 4)}
              avaliadoEm={AVALIADO_HA_POUCO}
              agora={AGORA_DA_DEMONSTRACAO}
              aoVerAlertas={() => {}}
            />
            <Superficie como="section" aria-label="Tendência de demonstração" className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-titulo font-semibold">Tendência de demonstração</h3>
                <Pilula tom="neutro" icone="calendario">
                  Período A
                </Pilula>
              </div>
              <div className="mt-auto">
                <Tendencia rotulo="Série de demonstração" pontos={SERIE_CHEIA} largura={320} altura={260} />
              </div>
            </Superficie>
            <FaixaPrevisao
              codigo="PRV-00"
              rotulo="Previsão de demonstração"
              maisProvavel={1280000}
              faixa={{ minimo: 1100000, maximo: 1450000 }}
              fato={820000}
              estimado={460000}
              selo="estimativa-simples"
              erroMedio={null}
              previstaEm={PREVISTA_DE_MANHA}
              formato="moeda-curta"
              estado="ok"
              origem={ORIGEM_A}
              aoAbrirConfianca={() => {}}
            />
          </div>
        </Secao>

        <Secao nome="CartaoNumero" nota="O cartão dos números de entrada. Sem dado fica em cinza: nunca zero, nunca some.">
          <Legenda>Os sete estados</Legenda>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {ESTADOS_DO_DADO.map((estado) => (
              <CartaoNumero
                key={estado}
                codigo={`P00.E.${estado}`}
                rotulo={`Estado: ${estado}`}
                valor={estado === 'ok' ? 4820 : null}
                formato="inteiro"
                estado={estado}
                meta="sua-meta"
                comparacao={{ valor: 6.4, rotulo: 'contra o período anterior', sentido: 'maior-melhor' }}
                origem={estado === 'ok' ? ORIGEM_A : undefined}
                aoAbrir={() => setGaveta(estado)}
                miniatura={<Tendencia rotulo={`Série do estado ${estado}`} pontos={SERIE_DE_BARRAS} variante="barras" />}
              />
            ))}
          </div>
          <Legenda>Tamanho destaque, comparação, mediana e meta</Legenda>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <CartaoNumero
              codigo="P00.E.11"
              rotulo="Destaque, com mediana e meta atingida"
              valor={1284530}
              mediana={980000}
              formato="moeda-curta"
              estado="ok"
              tamanho="destaque"
              className="sm:col-span-2"
              icone="dinheiro"
              comparacao={{ valor: 14, rotulo: 'contra o período anterior', sentido: 'maior-melhor' }}
              meta={{ alvo: 1500000, atingido: 86 }}
              origem={ORIGEM_A}
              aoAbrir={() => setGaveta('ok')}
              miniatura={<Tendencia rotulo="Série do destaque" pontos={SERIE_CHEIA} />}
            />
            <CartaoNumero
              codigo="P00.E.12"
              rotulo="Menor é melhor, e subiu"
              valor={200}
              formato="duracao"
              estado="ok"
              icone="relogio"
              comparacao={{ valor: 9.5, rotulo: 'contra o período anterior', sentido: 'menor-melhor' }}
              meta="sua-meta"
              origem={ORIGEM_VELHA}
            />
            <CartaoNumero
              codigo="P00.E.13"
              rotulo="Sem sentido de melhor ou pior"
              valor={42.5}
              formato="percentual"
              estado="ok"
              comparacao={{ valor: -2.1, rotulo: 'contra o período anterior', sentido: 'neutro' }}
              origem={ORIGEM_A}
            />
          </div>
        </Secao>

        <Secao nome="Semaforo" nota="Cor nunca vem sozinha: sempre ícone e texto. Valor ausente ou desconhecido cai em cinza.">
          <div className="flex flex-wrap items-center gap-3">
            {CORES.map((cor) => (
              <Semaforo key={cor ?? 'ausente'} cor={cor} desde={PREVISTA_DE_MANHA} agora={AGORA_DA_DEMONSTRACAO} />
            ))}
            <Semaforo cor="amarelo" rotulo="rótulo próprio" />
            <span className="flex items-center gap-2 text-legenda text-suave">
              ponto compacto:
              {CORES.map((cor) => (
                <Semaforo key={cor ?? 'ausente'} cor={cor} compacto />
              ))}
            </span>
          </div>
        </Secao>

        <Secao nome="Pilula" nota="Seis tons. O destaque é a cor da casa e nunca indica estado.">
          <div className="flex flex-wrap items-center gap-3">
            {TONS.map((tom) => (
              <Pilula key={tom} tom={tom}>{`tom ${tom}`}</Pilula>
            ))}
            <Pilula tom="ambar" icone="atencao">
              com ícone
            </Pilula>
          </div>
        </Secao>

        <Secao nome="Campo" nota="Rótulo, entrada e erro ligados: o leitor de tela lê o erro junto com o campo.">
          <Superficie className="grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Sem erro" valor="texto de demonstração" aoMudar={() => {}} />
            <Campo rotulo="Com erro" valor="" aoMudar={() => {}} erro="Informe o campo." />
          </Superficie>
        </Secao>

        <Secao nome="Aviso" nota="Mensagem da tela. O erro interrompe o leitor de tela; os outros tons esperam a vez.">
          <div className="flex flex-col gap-3">
            <Aviso>Falha de demonstração. Tente de novo.</Aviso>
            <Aviso tom="neutro">Aviso neutro de demonstração.</Aviso>
            <Aviso tom="sucesso">Sucesso de demonstração.</Aviso>
          </div>
        </Secao>

        <Secao nome="SeloOrigem" nota="De onde veio o número e quando foi atualizado. Sem fonte, nenhuma hora é mostrada.">
          <Superficie className="flex flex-col gap-3">
            <SeloOrigem />
            <SeloOrigem fonte="Sistema A" />
            <SeloOrigem {...ORIGEM_A} agora={AGORA_DA_DEMONSTRACAO} />
            <SeloOrigem {...ORIGEM_VELHA} limiteEmMinutos={60} agora={AGORA_DA_DEMONSTRACAO} />
          </Superficie>
        </Secao>

        <Secao nome="EstadoVazio" nota="Tudo o que não é número. Sempre em cinza; nenhum estado vazio usa verde.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {TIPOS_DE_VAZIO.map((tipo) => (
              <Superficie key={tipo}>
                <EstadoVazio
                  tipo={tipo}
                  detalhe={tipo === 'historico-em-formacao' ? contaAPartirDe('02/01/2026') : undefined}
                  acao={tipo === 'erro' ? { aoAcionar: () => {} } : undefined}
                />
              </Superficie>
            ))}
            <Superficie>
              <EstadoVazio tipo="carregando" />
            </Superficie>
          </div>
          <Legenda>Esqueleto: linha, número e cartão</Legenda>
          <Superficie className="grid gap-4 md:grid-cols-3">
            <Esqueleto forma="linha" />
            <Esqueleto forma="numero" />
            <Esqueleto forma="cartao" />
          </Superficie>
        </Secao>

        <Secao nome="Tendencia" nota="Minigráfico em SVG próprio. Buraco na série aparece como falha; nada é interpolado.">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Superficie className="flex flex-col gap-3">
              <Legenda>Linha</Legenda>
              <Tendencia rotulo="Série em linha" pontos={SERIE_CHEIA} largura={240} altura={96} />
            </Superficie>
            <Superficie className="flex flex-col gap-3">
              <Legenda>Linha com buracos</Legenda>
              <Tendencia rotulo="Série com buracos" pontos={SERIE_COM_BURACO} largura={240} altura={96} />
            </Superficie>
            <Superficie className="flex flex-col gap-3">
              <Legenda>Barras</Legenda>
              <Tendencia rotulo="Série em barras" pontos={SERIE_DE_BARRAS} variante="barras" largura={240} altura={96} />
            </Superficie>
            <Superficie className="flex flex-col gap-3">
              <Legenda>Série curta</Legenda>
              <Tendencia rotulo="Série curta" pontos={SERIE_CURTA} minimoDePontos={7} />
            </Superficie>
          </div>
        </Secao>

        <Secao nome="FaixaPrevisao" nota="Número mais provável, faixa, fato × estimado, acerto, data e selo. A palavra “previsão” está sempre à vista.">
          <div className="grid gap-4 xl:grid-cols-3">
            {SELOS.map((selo, i) => (
              <FaixaPrevisao
                key={selo}
                codigo={`PRV-0${i}`}
                rotulo={`Previsão de demonstração ${i + 1}`}
                maisProvavel={1280000}
                faixa={{ minimo: 1100000, maximo: 1450000, texto: 'leitura de demonstração da faixa' }}
                fato={820000}
                estimado={460000}
                selo={selo}
                erroMedio={i === 0 ? null : 8 + i}
                previstaEm={PREVISTA_DE_MANHA}
                formato="moeda-curta"
                estado="ok"
                origem={ORIGEM_A}
                aoAbrirConfianca={() => {}}
              />
            ))}
            <FaixaPrevisao
              codigo="PRV-03"
              rotulo="Sem a faixa"
              maisProvavel={1280000}
              faixa={null}
              fato={null}
              estimado={null}
              selo="estimativa-simples"
              erroMedio={null}
              previstaEm={null}
              formato="moeda-curta"
              estado="ok"
            />
            <FaixaPrevisao
              codigo="PRV-04"
              rotulo="Histórico em formação"
              maisProvavel={null}
              faixa={null}
              fato={null}
              estimado={null}
              selo="estimativa-simples"
              erroMedio={null}
              previstaEm={null}
              formato="moeda-curta"
              estado="historico-em-formacao"
            />
          </div>
        </Secao>

        <Secao nome="ListaAtencao" nota="No máximo 7 itens, um por causa. A única ação é abrir no sistema de origem.">
          <div className="grid gap-4 xl:grid-cols-2">
            <ListaAtencao itens={ITENS_DE_ATENCAO} agora={AGORA_DA_DEMONSTRACAO} aoVerAlertas={() => {}} />
            <div className="flex flex-col gap-4">
              <ListaAtencao itens={[]} avaliadoEm={AVALIADO_HA_POUCO} agora={AGORA_DA_DEMONSTRACAO} />
              <ListaAtencao itens={[]} />
              <ListaAtencao itens={ITENS_DE_ATENCAO} estado="sem-permissao" />
            </div>
          </div>
        </Secao>

        <Secao nome="TabelaIndicadores" nota="Os indicadores de uma família. Colunas ordenáveis; linha sem valor vai para o fim.">
          <Superficie respiro="nenhum" className="overflow-hidden">
            <TabelaIndicadores titulo="Família de demonstração" linhas={LINHAS_DE_INDICADOR} aoAbrir={() => setGaveta('ok')} />
          </Superficie>
          <Legenda>Coluna de números alinhada pela direita, com algarismos tabulares</Legenda>
          <Superficie className="max-w-xs">
            <ul className="numero flex flex-col gap-1 text-right text-titulo font-semibold">
              {[1284530.5, 98111.11, 7405.9, 111.11, 88888.88].map((valor) => (
                <li key={valor}>{formatar(valor, 'moeda')}</li>
              ))}
            </ul>
          </Superficie>
        </Secao>

        <Secao nome="Gaveta" nota="O detalhe por clique. Esc fecha e o foco volta a quem abriu.">
          <div className="flex flex-wrap gap-2">
            {ESTADOS_DO_DADO.map((estado) => (
              <button key={estado} type="button" className="botao-leve" onClick={() => setGaveta(estado)}>
                abrir a gaveta: {estado}
              </button>
            ))}
          </div>
          <Gaveta
            aberta={gaveta !== null}
            titulo="Indicador de demonstração A"
            subtitulo="P00.F1.I01 · definição de demonstração"
            aoFechar={() => setGaveta(null)}
            estado={gaveta ?? 'ok'}
            rodape={<SeloOrigem {...ORIGEM_A} agora={AGORA_DA_DEMONSTRACAO} />}
          >
            <div className="flex flex-col gap-5">
              <p className="text-corpo text-suave">
                Definição de demonstração: o que o indicador mede, de onde vem e como ler.
              </p>
              <Tendencia rotulo="Série de demonstração" pontos={SERIE_CHEIA} largura={320} altura={140} />
              <dl className="grid grid-cols-2 gap-3 text-corpo">
                <dt className="text-suave">Meta</dt>
                <dd className="text-right font-semibold text-cinza-texto">{SUA_META}</dd>
                <dt className="text-suave">Mediana</dt>
                <dd className="numero text-right font-semibold">{formatar(980000, 'moeda-curta')}</dd>
              </dl>
            </div>
          </Gaveta>
        </Secao>

        <Secao nome="BarraEtapas" nota="Jornada por etapa, na ordem recebida. Marca um só gargalo.">
          <Superficie>
            <BarraEtapas rotulo="Jornada de demonstração" etapas={ETAPAS} />
          </Superficie>
        </Secao>

        <Secao nome="Cascata" nota="Do preço de lista à margem de contribuição. Com passo sem valor, o total não é desenhado.">
          <div className="grid gap-4 xl:grid-cols-2">
            <Superficie>
              <Cascata rotulo="Cascata completa" passos={PASSOS_DA_CASCATA} estadoDaMargem="fechada" />
            </Superficie>
            <Superficie>
              <Cascata rotulo="Cascata com passo sem valor" passos={PASSOS_COM_BURACO} estadoDaMargem="provisoria" />
            </Superficie>
          </div>
        </Secao>

        <Secao nome="MapaCalor" nota="Um só matiz, neutro. Célula sem valor é hachurada e nunca usa a cor do zero.">
          <Superficie>
            <MapaCalor rotulo="Mapa de demonstração" {...MAPA} />
          </Superficie>
        </Secao>

        <Secao nome="LinhaDoDia" nota="Trilhas por horário, quatro estados, cada um com padrão próprio. Indício, não veredito.">
          <Superficie>
            <LinhaDoDia rotulo="Linha do dia de demonstração" trilhas={TRILHAS} escala={ESCALA} explicado={76} aoAbrir={() => setGaveta('ok')} />
          </Superficie>
          <Superficie>
            <LinhaDoDia rotulo="Linha do dia sem escala" trilhas={TRILHAS.slice(0, 1)} escala={null} explicado={null} />
          </Superficie>
        </Secao>

        <Secao nome="LinhaDoPedido" nota="Tempo trabalhado × espera por etapa. Tempos em duração; nenhuma média.">
          <Superficie>
            <LinhaDoPedido rotulo="Linha do pedido de demonstração" etapas={ETAPAS_DO_PEDIDO} aoAbrir={() => setGaveta('ok')} />
          </Superficie>
        </Secao>

        <Secao nome="ComparacaoLadoALado" nota="Duas a quatro pessoas. Posição só em grupo de 5 ou mais e amostra de 20 ou mais.">
          <ComparacaoLadoALado
            indicador={{ codigo: 'P00.F1.I01', nome: 'Indicador de demonstração A', sentido: 'maior-melhor' }}
            grupo={{ nome: 'Grupo de demonstração', tamanho: 12, amostra: 240 }}
            pessoas={PESSOAS}
            media={79}
            melhor={91}
            formato="inteiro"
            estado="ok"
            origem={ORIGEM_A}
          />
          <ComparacaoLadoALado
            indicador={{ codigo: 'P00.F1.I02', nome: 'Indicador de demonstração B', sentido: 'menor-melhor' }}
            grupo={{ nome: 'Grupo pequeno de demonstração', tamanho: 4, amostra: 19 }}
            pessoas={PESSOAS.slice(0, 2)}
            media={80}
            melhor={86}
            formato="inteiro"
            estado="ok"
          />
        </Secao>

        <Secao nome="SeletorEmpresa" nota="“Todas as empresas” mais a lista recebida. Sem lista, só o consolidado e a nota.">
          <Superficie className="flex flex-wrap items-center gap-6">
            <SeletorEmpresa valor="todas" todas="todas" aoMudar={() => {}} />
            <SeletorEmpresa valor={empresa} todas="todas" empresas={EMPRESAS_DE_DEMONSTRACAO} aoMudar={setEmpresa} />
          </Superficie>
        </Secao>

        <Secao nome="SeletorPeriodo" nota="Período do recorte, em pílula.">
          <Superficie className="flex flex-wrap items-center gap-6">
            <SeletorPeriodo valor={periodo} opcoes={PERIODOS_DE_DEMONSTRACAO} aoMudar={setPeriodo} />
          </Superficie>
        </Secao>

        <Secao nome="MigalhasNivel" nota="Empresa → departamento → pessoa. Cada nível acima do atual é clicável para subir.">
          <Superficie className="flex flex-col gap-3">
            <MigalhasNivel
              empresa="Todas as empresas"
              setor={nivel === 'empresa' ? null : 'Setor A'}
              pessoa={nivel === 'pessoa' ? 'Pessoa A' : null}
              aoSubir={setNivel}
            />
            <button type="button" className="botao-leve self-start" onClick={() => setNivel('pessoa')}>
              voltar aos três níveis
            </button>
          </Superficie>
        </Secao>

        <Secao nome="Superficie" nota="O cartão da casa: sólido, canto de 20 px, borda fina e brilho sutil no escuro.">
          <div className="grid gap-4 md:grid-cols-3">
            <Superficie>
              <p className="text-titulo font-semibold">vidro</p>
              <p className="text-corpo text-suave">o cartão padrão</p>
            </Superficie>
            <Superficie nivel="solida">
              <p className="text-titulo font-semibold">sólida</p>
              <p className="text-corpo text-suave">sem brilho nem sombra</p>
            </Superficie>
            <Superficie nivel="relevo">
              <p className="text-titulo font-semibold">relevo</p>
              <p className="text-corpo text-suave">um degrau acima</p>
            </Superficie>
          </div>
          <Legenda>Botões e campo</Legenda>
          <Superficie className="flex flex-wrap items-center gap-3">
            <button type="button" className="botao">
              Ação principal
            </button>
            <button type="button" className="botao-leve">
              Ação secundária
            </button>
            <button type="button" className="botao" disabled>
              Desligado
            </button>
            <label className="flex items-center gap-2 text-corpo">
              Campo
              <input className="campo w-56" placeholder="texto de demonstração" />
            </label>
          </Superficie>
        </Secao>

        <Secao nome="Icone" nota="Uma biblioteca só, um traço só. Sem rótulo o ícone é decoração.">
          <Superficie>
            <ul className="grid grid-cols-4 gap-3 text-legenda text-suave sm:grid-cols-6 xl:grid-cols-9">
              {NOMES_DE_ICONE.map((nome) => (
                <li key={nome} className="flex flex-col items-center gap-2 text-center">
                  <span className="text-texto">
                    <Icone nome={nome} tamanho={24} />
                  </span>
                  {nome}
                </li>
              ))}
            </ul>
          </Superficie>
        </Secao>
      </main>
    </div>
  )
}
