import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { AvisoDeFalha } from './AvisoDeFalha'
import type { SituacaoDaLeitura } from '../dados/leituraDoMotor'
import { EstadoVazio } from '../design/EstadoVazio'
import { dataHora } from '../design/formato'
import { Gaveta } from '../design/Gaveta'
import { PAINEIS } from '../paineis/fichas'

export const PERFIL: Record<string, string> = { master: 'dono', dev: 'desenvolvedor', leitor: 'leitor' }

/** Título da tela, com uma frase sobre o que ela faz. */
export function Cabecalho({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <header className="flex max-w-3xl flex-col gap-1">
      <h2 className="text-xl font-semibold tracking-tight">{titulo}</h2>
      {children && <p className="text-corpo text-suave">{children}</p>}
    </header>
  )
}

interface LeituraNaTela {
  situacao: SituacaoDaLeitura
  dados: readonly unknown[]
  recarregar: () => void
}

/** O que a tela mostra enquanto não há o que mostrar. Com dados na mão, uma releitura que falha só avisa. */
export function Conteudo({ leitura, vazio, children }: { leitura: LeituraNaTela; vazio?: string; children: ReactNode }) {
  const { situacao, dados, recarregar } = leitura
  if (situacao === 'carregando') return <EstadoVazio tipo="carregando" />
  if (situacao === 'sem_permissao') return <EstadoVazio tipo="sem-permissao" />
  if (situacao === 'aguardando_implantacao') {
    return <EstadoVazio tipo="aguardando-implantacao" detalhe="esta parte da administração ainda não foi publicada no banco" />
  }
  if (situacao === 'erro' && dados.length === 0) return <EstadoVazio tipo="erro" acao={{ aoAcionar: recarregar }} />
  if (situacao === 'sem_dado') return <EstadoVazio tipo="sem-dado" titulo={vazio ?? 'nada cadastrado'} />
  return (
    <>
      {situacao === 'erro' && <AvisoDeFalha aoTentar={recarregar} />}
      {children}
    </>
  )
}

/** "Antes: 30 min · mudou por Fulano em 25/12/2026 14:05 · motivo". Sem alteração, nada. */
export function Mudou(props: { antes: string | null; quem: string | null; quando: string | null; motivo: string | null }) {
  if (!props.quando) return null
  const quem = props.quem ? (PERFIL[props.quem] ?? props.quem) : 'autor não registrado'
  return (
    <p data-mudou className="text-legenda text-suave">
      Antes: {props.antes ?? 'em branco'} · mudou por {quem} em {dataHora(props.quando)}
      {props.motivo && ` · ${props.motivo}`}
    </p>
  )
}

export function Campo({ rotulo, nota, children }: { rotulo: string; nota?: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
      </label>
      {children(id)}
      {nota && <p className="text-legenda text-suave">{nota}</p>}
    </div>
  )
}

export function Escolha(props: {
  rotulo: string
  nota?: string
  valor: string
  opcoes: readonly { id: string; rotulo: string }[]
  aoMudar: (id: string) => void
  desabilitado?: boolean
}) {
  return (
    <Campo rotulo={props.rotulo} nota={props.nota}>
      {(id) => (
        <select id={id} className="campo" value={props.valor} disabled={props.desabilitado} onChange={(e) => props.aoMudar(e.target.value)}>
          {props.opcoes.map((o) => (
            <option key={o.id} value={o.id}>
              {o.rotulo}
            </option>
          ))}
        </select>
      )}
    </Campo>
  )
}

export function Texto(props: {
  rotulo: string
  nota?: string
  valor: string
  aoMudar: (texto: string) => void
  tipo?: 'text' | 'date' | 'time'
  modo?: 'decimal' | 'numeric'
  obrigatorio?: boolean
}) {
  return (
    <Campo rotulo={props.rotulo} nota={props.nota}>
      {(id) => (
        <input
          id={id}
          className="campo"
          type={props.tipo ?? 'text'}
          inputMode={props.modo}
          required={props.obrigatorio}
          autoComplete="off"
          value={props.valor}
          onChange={(e) => props.aoMudar(e.target.value)}
        />
      )}
    </Campo>
  )
}

export function Marcacoes(props: {
  rotulo: string
  opcoes: readonly { id: string; rotulo: string }[]
  marcadas: readonly string[]
  aoMudar: (marcadas: string[]) => void
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="pb-1 text-sm font-medium">{props.rotulo}</legend>
      {props.opcoes.map((o) => (
        <label key={o.id} className="flex min-h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={props.marcadas.includes(o.id)}
            onChange={(e) => props.aoMudar(e.target.checked ? [...props.marcadas, o.id] : props.marcadas.filter((m) => m !== o.id))}
          />
          {o.rotulo}
        </label>
      ))}
    </fieldset>
  )
}

export function SeletorDePainel({ valor, aoMudar }: { valor: number; aoMudar: (n: number) => void }) {
  return (
    <Escolha
      rotulo="Painel"
      valor={String(valor)}
      opcoes={PAINEIS.map((p) => ({ id: String(p.n), rotulo: `${p.n}. ${p.nome}` }))}
      aoMudar={(id) => aoMudar(Number(id))}
    />
  )
}

/** "1.234,5" ou "1234.5" → 1234.5. Vazio → null. Texto que não é número → NaN. */
export function numeroDigitado(texto: string): number | null {
  const limpo = texto.trim()
  if (limpo === '') return null
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpo)) return Number(limpo.replace(/\./g, '').replace(',', '.'))
  return /^-?\d+([.,]\d+)?$/.test(limpo) ? Number(limpo.replace(',', '.')) : NaN
}

/** Número obrigatório e positivo ou zero: devolve o valor ou lança a frase para a tela. */
export function exigirNumero(texto: string, campo: string): number {
  const valor = numeroDigitado(texto)
  if (valor === null || Number.isNaN(valor) || valor < 0) throw new Error(`Preencha "${campo}" com um número, zero ou maior.`)
  return valor
}

/** Inteiro opcional: vazio devolve `null`. */
export function inteiroOpcional(texto: string, campo: string, minimo = 0): number | null {
  const valor = numeroDigitado(texto)
  if (valor === null) return null
  if (!Number.isInteger(valor) || valor < minimo) throw new Error(`Preencha "${campo}" com um número inteiro a partir de ${minimo}, ou deixe em branco.`)
  return valor
}

export const numeroNaTela = (valor: number): string => valor.toLocaleString('pt-BR', { maximumFractionDigits: 6 })
export const comUnidade = (valor: number | null, unidade: string | null): string =>
  valor === null ? 'em branco' : `${numeroNaTela(valor)}${unidade ? (unidade === '%' ? '%' : ` ${unidade}`) : ''}`

/**
 * Toda mudança abre numa gaveta e leva o motivo. `aoGravar` lança um erro com a frase para a tela quando
 * não grava; dando certo, a gaveta fecha e a lista é relida.
 */
export function Formulario(props: {
  titulo: string
  subtitulo?: string
  aviso?: string
  rotuloDeGravar?: string
  motivoOpcional?: boolean
  aoGravar: (motivo: string) => Promise<void>
  aoGravado: () => void
  aoFechar: () => void
  children?: ReactNode
}) {
  const [motivo, setMotivo] = useState('')
  const [gravando, setGravando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (gravando) return
    if (!props.motivoOpcional && !motivo.trim()) {
      setErro('Escreva o motivo: ele fica no histórico.')
      return
    }
    setErro(null)
    setGravando(true)
    try {
      await props.aoGravar(motivo.trim())
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível gravar agora.')
      setGravando(false)
      return
    }
    props.aoGravado()
    props.aoFechar()
  }

  return (
    <Gaveta aberta titulo={props.titulo} subtitulo={props.subtitulo} aoFechar={props.aoFechar}>
      <form className="flex flex-col gap-5" onSubmit={(e) => void enviar(e)} noValidate>
        {props.aviso && (
          <p role="note" className="rounded-controle bg-ambar-fundo px-3 py-2 text-sm text-ambar-texto">
            {props.aviso}
          </p>
        )}
        {props.children}
        <Campo rotulo={props.motivoOpcional ? 'Motivo (opcional)' : 'Motivo'} nota="Fica no histórico, com o seu nome, a hora e o valor anterior.">
          {(id) => <textarea id={id} className="campo py-2" rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} />}
        </Campo>
        {erro && (
          <p role="alert" className="text-sm text-critico-texto">
            {erro}
          </p>
        )}
        <div className="flex gap-3">
          <button type="submit" className="botao" disabled={gravando}>
            {gravando ? 'Gravando…' : (props.rotuloDeGravar ?? 'Gravar')}
          </button>
          <button type="button" className="botao-leve" onClick={props.aoFechar}>
            Cancelar
          </button>
        </div>
      </form>
    </Gaveta>
  )
}
