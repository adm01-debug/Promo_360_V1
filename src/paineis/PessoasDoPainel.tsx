// Comparação lado a lado (Q41) e linha do dia (Q42). Só aparecem quando o banco diz que a chamada
// seria aceita (chave legal ligada e dono); com a chave desligada, nada disto existe na tela.
import { useId, useState, type ReactNode } from 'react'
import { FalhaDeLeitura } from '../dados/leituraDoMotor'
import {
  compararPessoas,
  lerLinhaDoDia,
  podeComparar,
  podeVerLinhaDoDia,
  termosPendentes,
  usePermitido,
  type LinhaComparada,
  type TrechoDoBanco,
} from '../dados/useComparacao'
import { useOpcoes, type Opcao } from '../dados/useFiltros'
import { PERIODO_DO_MOTOR, type Recorte } from '../dados/useRecorte'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { ComparacaoLadoALado } from '../design/ComparacaoLadoALado'
import { EstadoVazio } from '../design/EstadoVazio'
import type { NomeDoIcone } from '../design/icones'
import { LinhaDoDia } from '../design/LinhaDoDia'
import { Superficie } from '../design/Superficie'
import { MAXIMO_LADO_A_LADO } from '../design/textosDeEstado'
import { formatoDaUnidade } from './dadosReais'
import { PAINEIS_COM_LINHA_DO_DIA, PAINEIS_SEM_COMPARACAO, trilhasDe } from './pessoas'
import {
  AMOSTRA_PEQUENA,
  COMPARAR,
  NOTA_DA_COMPARACAO,
  NOTA_DA_LINHA_DO_DIA,
  POUCAS_PESSOAS,
  SEM_DADO_DAS_PESSOAS,
  SEM_NOMES_PARA_O_DIA,
  SEM_TRECHOS,
  TITULO_DA_COMPARACAO,
  TITULO_DA_LINHA_DO_DIA,
  VER_O_DIA,
  termoPendente,
} from './textos'

const SENTIDO = { maior_melhor: 'maior-melhor', menor_melhor: 'menor-melhor', neutro: 'neutro' } as const

/** Uma leitura pedida por clique. Mudar a `chave` descarta o resultado anterior. */
function usePedido<T>(chave: string) {
  const [estado, setEstado] = useState<{ chave: string; situacao: 'carregando' | 'erro' | 'sem-permissao' } | { chave: string; situacao: 'pronto'; dados: T } | null>(null)
  const pedir = (ler: () => Promise<T>) => {
    setEstado({ chave, situacao: 'carregando' })
    const guardar = (novo: NonNullable<typeof estado>) => setEstado((atual) => (atual?.chave === novo.chave ? novo : atual))
    ler().then(
      (dados) => guardar({ chave, situacao: 'pronto', dados }),
      (falha: unknown) =>
        guardar({ chave, situacao: falha instanceof FalhaDeLeitura && falha.motivo === 'sem-permissao' ? 'sem-permissao' : 'erro' }),
    )
  }
  return { resultado: estado?.chave === chave ? estado : null, pedir }
}

function Bloco({ titulo, nota, icone, children }: { titulo: string; nota: string; icone: NomeDoIcone; children: ReactNode }) {
  const id = useId()
  return (
    <Superficie como="section" aria-labelledby={id} className="flex flex-col gap-4">
      <CabecalhoDeBloco id={id} icone={icone} titulo={titulo} nota={nota} />
      {children}
    </Superficie>
  )
}

/** Quem falta assinar, em cinza e pelo nome; sem pendência, nada. */
function TermoPendente({ chaves, pessoas }: { chaves: readonly string[]; pessoas: readonly Opcao[] }) {
  if (chaves.length === 0) return null
  return (
    <p role="status" className="text-corpo text-cinza-texto">
      {termoPendente(chaves.map((c) => pessoas.find((p) => p.chave === c)?.rotulo ?? c))}
    </p>
  )
}

interface ComPendencia<T> {
  linhas: T[]
  pendentes: string[]
}

export function Comparar({
  painel,
  recorte,
  pessoas,
  comparar = compararPessoas,
  pendentes = termosPendentes,
}: {
  painel: number
  recorte: Recorte
  pessoas: readonly Opcao[]
  comparar?: typeof compararPessoas
  pendentes?: typeof termosPendentes
}) {
  const [escolhidas, setEscolhidas] = useState<string[]>(() => (recorte.pessoa ? [recorte.pessoa] : []))
  const periodo = PERIODO_DO_MOTOR[recorte.periodo] ?? 'este_mes'
  const { resultado, pedir } = usePedido<ComPendencia<LinhaComparada>>(JSON.stringify([painel, periodo, recorte.empresa, escolhidas]))

  const ler = async () => {
    const [linhas, faltam] = await Promise.all([comparar(painel, escolhidas, periodo, recorte.empresa), pendentes('comparacao_entre_pessoas', escolhidas)])
    return { linhas, pendentes: faltam }
  }

  if (pessoas.length < 2) return <p className="text-corpo text-cinza-texto">{POUCAS_PESSOAS}</p>
  const cheia = escolhidas.length >= MAXIMO_LADO_A_LADO
  const codigos = resultado?.situacao === 'pronto' ? [...new Set(resultado.dados.linhas.map((l) => l.codigo))] : []

  return (
    <>
      <form
        className="flex flex-col items-start gap-3"
        onSubmit={(evento) => {
          evento.preventDefault()
          if (escolhidas.length >= 2) pedir(ler)
        }}
      >
        <fieldset className="w-full">
          <legend className="pb-2 text-legenda font-medium text-suave">{`Pessoas (${escolhidas.length} de ${MAXIMO_LADO_A_LADO})`}</legend>
          <div className="grid max-h-52 gap-x-4 overflow-y-auto rounded-controle border border-borda px-3 py-2 sm:grid-cols-2 lg:grid-cols-3">
            {pessoas.map((p) => {
              const marcada = escolhidas.includes(p.chave)
              return (
                <label key={p.chave} className="flex min-h-controle-p items-center gap-2 text-corpo">
                  <input
                    type="checkbox"
                    checked={marcada}
                    disabled={!marcada && cheia}
                    onChange={() => setEscolhidas((atual) => (marcada ? atual.filter((c) => c !== p.chave) : [...atual, p.chave]))}
                    className="h-4 w-4 accent-[rgb(var(--destaque))]"
                  />
                  <span title={p.rotulo} className="min-w-0 truncate">
                    {p.rotulo}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
        <button type="submit" className="botao-leve" disabled={escolhidas.length < 2}>
          {COMPARAR}
        </button>
      </form>
      {resultado && resultado.situacao !== 'pronto' && (
        <EstadoVazio
          tipo={resultado.situacao}
          tamanho="secao"
          acao={resultado.situacao === 'erro' ? { aoAcionar: () => pedir(ler) } : undefined}
        />
      )}
      {resultado?.situacao === 'pronto' && <TermoPendente chaves={resultado.dados.pendentes} pessoas={pessoas} />}
      {resultado?.situacao === 'pronto' && codigos.length === 0 && resultado.dados.pendentes.length === 0 && <EstadoVazio tipo="sem-dado" tamanho="secao" detalhe={SEM_DADO_DAS_PESSOAS} />}
      {resultado?.situacao === 'pronto' &&
        codigos.map((codigo) => {
          const linhas = resultado.dados.linhas.filter((l) => l.codigo === codigo)
          const primeira = linhas[0]
          // Lado a lado pede duas: se só uma assinou o termo, o aviso acima explica.
          if (!primeira || linhas.length < 2) return null
          const { formato, fator } = formatoDaUnidade(primeira.unidade)
          const vezes = (v: number | null) => (v === null ? null : v * fator)
          const comDado = linhas.find((l) => l.estado === 'com_dado')
          return (
            <ComparacaoLadoALado
              key={codigo}
              indicador={{ codigo, nome: primeira.nome, sentido: SENTIDO[primeira.sentido as keyof typeof SENTIDO] ?? 'neutro' }}
              grupo={{ nome: primeira.grupo === 'departamento' ? 'Mesmo departamento' : 'Empresa toda', tamanho: primeira.grupoTamanho, amostra: null }}
              pessoas={linhas.map((l) => ({
                id: l.pessoa,
                nome: l.pessoaNome,
                valor: vezes(l.valor),
                posicao: l.posicao,
                faixa: null,
                nota: l.estado === 'amostra_pequena' ? AMOSTRA_PEQUENA : undefined,
              }))}
              media={vezes(comDado?.mediaGrupo ?? null)}
              melhor={vezes(comDado?.melhorGrupo ?? null)}
              formato={formato}
              origem={{ fonte: primeira.fonte, atualizadoEm: primeira.geradoEm }}
              estado="ok"
            />
          )
        })}
    </>
  )
}

const hoje = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())

export function Dia({
  recorte,
  pessoas,
  ler = lerLinhaDoDia,
  pendentes = termosPendentes,
}: {
  recorte: Recorte
  pessoas: readonly Opcao[]
  ler?: typeof lerLinhaDoDia
  pendentes?: typeof termosPendentes
}) {
  const [pessoa, setPessoa] = useState(recorte.pessoa ?? '')
  const [dia, setDia] = useState(hoje)
  const id = useId()
  const { resultado, pedir } = usePedido<ComPendencia<TrechoDoBanco>>(`${pessoa}|${dia}`)
  const lerDia = async () => {
    const [linhas, faltam] = await Promise.all([ler(pessoa, dia), pendentes('linha_do_dia_individual', [pessoa])])
    return { linhas, pendentes: faltam }
  }

  if (pessoas.length === 0) return <p className="text-corpo text-cinza-texto">{SEM_NOMES_PARA_O_DIA}</p>
  const nome = pessoas.find((p) => p.chave === pessoa)?.rotulo
  const campo = 'campo min-h-controle-m w-auto'

  return (
    <>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(evento) => {
          evento.preventDefault()
          if (pessoa && dia) pedir(lerDia)
        }}
      >
        <label className="flex flex-col gap-1 text-legenda font-medium text-suave" htmlFor={`${id}-pessoa`}>
          Pessoa
          <select id={`${id}-pessoa`} value={pessoa} onChange={(e) => setPessoa(e.target.value)} className={campo}>
            <option value="">Escolha</option>
            {pessoas.map((p) => (
              <option key={p.chave} value={p.chave}>
                {p.rotulo}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-legenda font-medium text-suave" htmlFor={`${id}-dia`}>
          Dia
          <input id={`${id}-dia`} type="date" value={dia} max={hoje()} onChange={(e) => setDia(e.target.value)} className={campo} />
        </label>
        <button type="submit" className="botao-leve" disabled={!pessoa || !dia}>
          {VER_O_DIA}
        </button>
      </form>
      {resultado && resultado.situacao !== 'pronto' && (
        <EstadoVazio
          tipo={resultado.situacao}
          tamanho="secao"
          acao={resultado.situacao === 'erro' ? { aoAcionar: () => pedir(lerDia) } : undefined}
        />
      )}
      {resultado?.situacao === 'pronto' &&
        (resultado.dados.pendentes.length > 0 ? (
          <TermoPendente chaves={resultado.dados.pendentes} pessoas={pessoas} />
        ) : resultado.dados.linhas.length === 0 ? (
          <EstadoVazio tipo="sem-dado" tamanho="secao" detalhe={SEM_TRECHOS} />
        ) : (
          <LinhaDoDia rotulo={`Linha do dia de ${nome ?? pessoa}`} trilhas={trilhasDe(resultado.dados.linhas)} />
        ))}
    </>
  )
}

export function PessoasDoPainel({ painel, recorte, ativo }: { painel: number; recorte: Recorte; ativo: boolean }) {
  const compara = usePermitido(ativo && !PAINEIS_SEM_COMPARACAO.includes(painel), `comparar|${painel}`, () => podeComparar(painel))
  const temDia = usePermitido(ativo && PAINEIS_COM_LINHA_DO_DIA.includes(painel), 'dia', podeVerLinhaDoDia)
  const lista = useOpcoes(compara || temDia ? painel : null, ['pessoa'], { setor: recorte.setor, cargo: recorte.filtros?.cargo, unidade: recorte.filtros?.unidade })
  const pessoas = lista.dados.pessoa ?? []
  if (!compara && !temDia) return null
  // Trocar de painel ou de filtro descarta a escolha: pessoa fora da lista não fica marcada.
  const escolha = JSON.stringify([painel, recorte.setor, recorte.pessoa, recorte.filtros?.cargo, recorte.filtros?.unidade])

  const comLista = (filhos: ReactNode) =>
    lista.situacao === 'carregando' ? (
      <EstadoVazio tipo="carregando" tamanho="cartao" />
    ) : lista.situacao === 'erro' ? (
      <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: lista.recarregar }} />
    ) : (
      filhos
    )

  return (
    <div data-pessoas-do-painel className="flex flex-col gap-[var(--vao-da-grade)] pt-3">
      {compara && (
        <Bloco titulo={TITULO_DA_COMPARACAO} nota={NOTA_DA_COMPARACAO} icone="equipe">
          {comLista(<Comparar key={escolha} painel={painel} recorte={recorte} pessoas={pessoas} />)}
        </Bloco>
      )}
      {temDia && (
        <Bloco titulo={TITULO_DA_LINHA_DO_DIA} nota={NOTA_DA_LINHA_DO_DIA} icone="relogio">
          {comLista(<Dia key={escolha} recorte={recorte} pessoas={pessoas} />)}
        </Bloco>
      )}
    </div>
  )
}
