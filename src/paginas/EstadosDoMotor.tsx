// Página interna, só em desenvolvimento e só para o perfil desenvolvedor: mostra o que cada hook do
// motor devolve agora (situação, itens, fonte e hora) e os seis estados que a tela sabe desenhar.
// Não entra no pacote de produção (rota /dev/motor, carregada só com `import.meta.env.DEV`).
import { useState } from 'react'
import type { SituacaoDaLeitura } from '../dados/leituraDoMotor'
import { useAlertas } from '../dados/useAlertas'
import { useAtencao } from '../dados/useAtencao'
import { useEntrada } from '../dados/useEntrada'
import { useIndicadores, type NumeroDoPainel } from '../dados/useIndicadores'
import { useSemaforo } from '../dados/useSemaforo'
import { EstadoVazio } from '../design/EstadoVazio'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { PAINEIS } from '../paineis/fichas'

const RECORTE = { empresa: 'todas', periodo: 'este-mes', setor: null, pessoa: null }

/** Os seis estados que todo hook devolve, com o desenho de cada um. `pronto` é o sétimo: há o que mostrar. */
const ESTADOS: { situacao: SituacaoDaLeitura; vazio: Parameters<typeof EstadoVazio>[0]['tipo'] }[] = [
  { situacao: 'carregando', vazio: 'carregando' },
  { situacao: 'erro', vazio: 'erro' },
  { situacao: 'sem_permissao', vazio: 'sem-permissao' },
  { situacao: 'sem_dado', vazio: 'sem-dado' },
  { situacao: 'aguardando_implantacao', vazio: 'aguardando-implantacao' },
  { situacao: 'historico_em_formacao', vazio: 'historico-em-formacao' },
]

function Bloco({ titulo, situacao, lidoEm, children }: { titulo: string; situacao: SituacaoDaLeitura; lidoEm: Date | null; children?: React.ReactNode }) {
  return (
    <Superficie como="section" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-titulo font-semibold">{titulo}</h2>
        <p className="text-legenda text-suave">
          situação: <span data-situacao className="font-semibold text-texto">{situacao}</span>
          {lidoEm && <> · lido às {lidoEm.toLocaleTimeString('pt-BR')}</>}
        </p>
      </div>
      {children}
    </Superficie>
  )
}

function Numeros({ numeros }: { numeros: readonly NumeroDoPainel[] }) {
  if (numeros.length === 0) return null
  return (
    <ul className="flex flex-col divide-y divide-borda text-corpo">
      {numeros.map((n) => (
        <li key={n.codigo} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
          <span>
            <span className="numero text-suave">{n.codigo}</span> {n.nome}
          </span>
          <span className="flex flex-wrap items-center gap-3">
            <span className="font-medium">{n.valor === null ? n.estado : `${n.valor} ${n.unidade ?? ''}`}</span>
            <SeloOrigem fonte={n.valor === null ? null : n.fonte} atualizadoEm={n.geradoEm} referenciaAbrir={n.referenciaAbrir} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function EstadosDoMotor({ podeVer = true }: { podeVer?: boolean }) {
  const [painel, setPainel] = useState(7)
  const entrada = useEntrada(painel, podeVer, RECORTE)
  const indicadores = useIndicadores(painel, podeVer, RECORTE)
  const alertas = useAlertas(painel, podeVer)
  const atencao = useAtencao(podeVer)
  const semaforo = useSemaforo(podeVer)

  if (!podeVer) {
    return (
      <main className="mx-auto max-w-leitura p-8">
        <EstadoVazio tipo="sem-permissao" tamanho="pagina" />
      </main>
    )
  }

  return (
    <main data-estados-do-motor className="mx-auto flex max-w-5xl flex-col gap-6 p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-cabecalho font-semibold tracking-tight">Estados do motor</h1>
        <p className="text-corpo text-suave">Página interna do desenvolvedor: o que cada hook de src/dados/ devolve agora. Não aparece no pacote de produção.</p>
        <label className="flex items-center gap-2 text-corpo">
          Painel
          <select value={painel} onChange={(evento) => setPainel(Number(evento.target.value))} className="rounded-controle border border-borda bg-relevo px-2 py-1">
            {PAINEIS.map((p) => (
              <option key={p.n} value={p.n}>
                {p.n} · {p.nome}
              </option>
            ))}
          </select>
        </label>
      </header>

      <Bloco titulo="useEntrada" situacao={entrada.situacao} lidoEm={entrada.lidoEm}>
        <Numeros numeros={entrada.dados} />
      </Bloco>
      <Bloco titulo="useIndicadores" situacao={indicadores.situacao} lidoEm={indicadores.lidoEm}>
        <Numeros numeros={indicadores.dados} />
      </Bloco>
      <Bloco titulo="useAlertas" situacao={alertas.situacao} lidoEm={alertas.lidoEm}>
        <ul className="flex flex-col divide-y divide-borda text-corpo">
          {alertas.dados.alertas.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span>
                {a.nome} · {a.gravidade}
                {a.emSilencio ? ' · em silêncio' : ''}
              </span>
              <SeloOrigem fonte={a.fonte} atualizadoEm={a.atualizadaEm} referenciaAbrir={a.referenciaAbrir} />
            </li>
          ))}
        </ul>
      </Bloco>
      <Bloco titulo="useAtencao" situacao={atencao.situacao} lidoEm={atencao.lidoEm}>
        <ul className="flex flex-col divide-y divide-borda text-corpo">
          {atencao.dados.itens.map((i) => (
            <li key={i.id} className="py-2">
              {i.posicao}. {i.titulo} · painel {i.painel} · {i.gravidade}
            </li>
          ))}
        </ul>
        {atencao.dados.mais > 0 && <p className="text-legenda text-suave">mais {atencao.dados.mais}</p>}
      </Bloco>
      <Bloco titulo="useSemaforo" situacao={semaforo.situacao} lidoEm={semaforo.lidoEm}>
        <ul className="flex flex-col divide-y divide-borda text-corpo">
          {semaforo.dados.cores.map((c) => (
            <li key={`${c.painel}-${c.empresa}`} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span>
                painel {c.painel} · {c.empresa} · {c.cor} · {c.motivo}
              </span>
              <SeloOrigem fonte={c.fonte} atualizadoEm={c.atualizadoEm} />
            </li>
          ))}
        </ul>
      </Bloco>

      <section aria-labelledby="seis-estados" className="flex flex-col gap-3">
        <h2 id="seis-estados" className="text-titulo font-semibold">
          Os seis estados que todo hook devolve
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ESTADOS.map((estado) => (
            <Superficie key={estado.situacao} data-estado={estado.situacao} className="flex flex-col gap-2">
              <p className="numero text-legenda text-suave">{estado.situacao}</p>
              <EstadoVazio tipo={estado.vazio} tamanho="cartao" />
            </Superficie>
          ))}
        </div>
      </section>
    </main>
  )
}
