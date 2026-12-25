// Ficha do colaborador (etapa 207): uma página por pessoa. O sigilo é do banco: o que a sessão não pode
// ver chega como "sem acesso", sem dizer se existe dado.
import { useId, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { podeComparar, podeVerLinhaDoDia, usePermitido } from '../dados/useComparacao'
import { lerFichaDoColaborador, situacaoDoBloco, useFichaDoColaborador, type CadastroDoColaborador } from '../dados/useDetalhe'
import type { NumeroDoPainel } from '../dados/useIndicadores'
import { PERIODO_DO_MOTOR, useRecorte } from '../dados/useRecorte'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { EstadoVazio } from '../design/EstadoVazio'
import { formatar } from '../design/formato'
import type { NomeDoIcone } from '../design/icones'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { TITULO_DO_VAZIO, vazioDoEstado } from '../design/textosDeEstado'
import { numeroNaTela } from '../paineis/dadosReais'
import { PessoasDoPainel } from '../paineis/PessoasDoPainel'
import { TITULO_DA_COMPARACAO, TITULO_DA_LINHA_DO_DIA } from '../paineis/textos'
import { useTituloDaPagina } from '../useTituloDaPagina'
import { CabecalhoDoDetalhe } from './Cabecalho'
import {
  BLOCOS_DA_FICHA,
  bloqueadoPelaChave,
  CHAVE_DA_COMPARACAO,
  CHAVE_DA_LINHA_DO_DIA,
  FALTA_A_FUNCAO,
  NOTA_DA_FICHA,
  NOTA_DOS_RESUMOS,
  RESUMOS_AGUARDANDO,
  TITULO_BLOQUEADO,
  TITULO_DA_FICHA,
  TITULO_DOS_RESUMOS,
} from './textos'

const PAINEL_PESSOAS = 10
const ICONE: Readonly<Record<string, NomeDoIcone>> = {
  custo: 'dinheiro',
  presenca: 'calendario',
  advertencias: 'atencao',
  comunicacao: 'comunicacao',
  entrega: 'meta',
  tarefas: 'lista',
}

function Bloco({ nome, titulo, nota, icone, children }: { nome: string; titulo: string; nota?: string; icone: NomeDoIcone; children: ReactNode }) {
  const id = useId()
  return (
    <Superficie como="section" aria-labelledby={id} data-bloco={nome} className="mb-[var(--vao-da-grade)] flex break-inside-avoid flex-col gap-3">
      <CabecalhoDeBloco id={id} icone={icone} titulo={titulo} nota={nota} />
      {children}
    </Superficie>
  )
}

function Cadastro({ cadastro }: { cadastro: CadastroDoColaborador }) {
  const linhas = [
    ['Nome', cadastro.nome],
    ['Situação', cadastro.situacao],
    ['Departamento', cadastro.setor],
    ['Cargo', cadastro.cargo],
    ['Unidade', cadastro.unidade],
    ['Gestor', cadastro.gestor],
  ] as const
  return (
    <Bloco nome="cadastro" titulo="Cadastro" icone="usuario">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-corpo">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="contents">
            <dt className="text-suave">{rotulo}</dt>
            <dd className={valor ? 'font-medium' : 'text-cinza-texto'}>{valor ?? 'não informado'}</dd>
          </div>
        ))}
      </dl>
      <SeloOrigem fonte={cadastro.fonte} atualizadoEm={cadastro.geradoEm} />
    </Bloco>
  )
}

function Numeros({ numeros, periodoEncerrado }: { numeros: readonly NumeroDoPainel[]; periodoEncerrado: boolean }) {
  if (situacaoDoBloco(numeros) === 'sem_permissao') return <EstadoVazio tipo="sem-permissao" tamanho="cartao" />
  return (
    <ul className="flex flex-col divide-y divide-borda">
      {numeros.map((numero) => {
        const tela = numeroNaTela(numero, { periodoEncerrado })
        const vazio = vazioDoEstado(tela.estado)
        return (
          <li key={numero.codigo} data-codigo={numero.codigo} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <span className="min-w-0 text-corpo">{numero.nome}</span>
            {tela.valor !== null && tela.estado === 'ok' ? (
              <span className="flex flex-wrap items-center gap-3">
                <span className="numero whitespace-nowrap text-corpo font-semibold">{formatar(tela.valor, tela.formato)}</span>
                <SeloOrigem {...tela.origem} />
              </span>
            ) : (
              <span className="text-legenda text-cinza-texto">{TITULO_DO_VAZIO[vazio && vazio !== 'carregando' ? vazio : 'sem-dado']}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function FichaDoColaborador({ ler = lerFichaDoColaborador }: { ler?: typeof lerFichaDoColaborador }) {
  const { chave = '' } = useParams()
  const { recorte } = useRecorte()
  // Sem o nome da pessoa na aba nem no histórico do navegador.
  useTituloDaPagina(TITULO_DA_FICHA)
  const { situacao, dados: ficha, recarregar } = useFichaDoColaborador(chave, PERIODO_DO_MOTOR[recorte.periodo] ?? 'este_mes', ler)
  const compara = usePermitido(ficha !== null, 'comparar|10', () => podeComparar(PAINEL_PESSOAS))
  const temDia = usePermitido(ficha !== null, 'dia', podeVerLinhaDoDia)

  return (
    <article className="mx-auto flex w-full max-w-conteudo flex-col gap-6">
      <CabecalhoDoDetalhe titulo={TITULO_DA_FICHA} nota={NOTA_DA_FICHA} />
      {!ficha ? (
        <Superficie>
          {situacao === 'carregando' && <EstadoVazio tipo="carregando" tamanho="pagina" />}
          {situacao === 'sem_permissao' && <EstadoVazio tipo="sem-permissao" tamanho="pagina" />}
          {situacao === 'aguardando_implantacao' && <EstadoVazio tipo="aguardando-implantacao" tamanho="pagina" detalhe={FALTA_A_FUNCAO} />}
          {situacao === 'erro' && <EstadoVazio tipo="erro" tamanho="pagina" acao={{ aoAcionar: recarregar }} />}
        </Superficie>
      ) : (
        <>
          {situacao === 'erro' && <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: recarregar }} />}
          <div className="gap-[var(--vao-da-grade)] lg:columns-2">
            <Cadastro cadastro={ficha.cadastro} />
            {ficha.blocos.map(({ bloco, numeros }) => {
              const texto = BLOCOS_DA_FICHA[bloco]
              return texto ? (
                <Bloco key={bloco} nome={bloco} icone={ICONE[bloco] ?? 'lista'} {...texto}>
                  <Numeros numeros={numeros} periodoEncerrado={recorte.periodo === 'mes-anterior'} />
                </Bloco>
              ) : null
            })}
            {!compara && (
              <Bloco nome="comparacao" titulo={TITULO_DA_COMPARACAO} icone="equipe">
                <EstadoVazio tipo="sem-permissao" tamanho="cartao" titulo={TITULO_BLOQUEADO} detalhe={bloqueadoPelaChave(CHAVE_DA_COMPARACAO)} />
              </Bloco>
            )}
            {!temDia && (
              <Bloco nome="linha-do-dia" titulo={TITULO_DA_LINHA_DO_DIA} icone="relogio">
                <EstadoVazio tipo="sem-permissao" tamanho="cartao" titulo={TITULO_BLOQUEADO} detalhe={bloqueadoPelaChave(CHAVE_DA_LINHA_DO_DIA)} />
              </Bloco>
            )}
            <Bloco nome="resumos" titulo={TITULO_DOS_RESUMOS} nota={NOTA_DOS_RESUMOS} icone="previsao">
              <EstadoVazio tipo="aguardando-implantacao" tamanho="cartao" detalhe={RESUMOS_AGUARDANDO} />
            </Bloco>
          </div>
          {(compara || temDia) && <PessoasDoPainel painel={PAINEL_PESSOAS} recorte={{ ...recorte, setor: null, pessoa: chave, filtros: {} }} ativo />}
        </>
      )}
    </article>
  )
}
