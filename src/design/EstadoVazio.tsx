import type { ReactNode } from 'react'
import { Esqueleto } from './Esqueleto'
import { Icone } from './Icone'
import type { NomeDoIcone } from './icones'
import { CARREGANDO, DETALHE_DO_VAZIO, TENTAR_DE_NOVO, TITULO_DO_VAZIO, type TipoDeVazio } from './textosDeEstado'

const ICONE: Record<TipoDeVazio, NomeDoIcone> = {
  'sem-dado': 'sem-dado',
  'aguardando-implantacao': 'ampulheta',
  'historico-em-formacao': 'historico',
  'sem-permissao': 'cadeado',
  erro: 'erro',
}

const TAMANHO = {
  /** Só o ícone e o nome do estado, em uma linha: para quem já desenha a silhueta ao lado. */
  marca: { caixa: 'gap-1', titulo: 'text-legenda', icone: 16 },
  cartao: { caixa: 'gap-2 py-1', titulo: 'text-titulo', icone: 20 },
  secao: { caixa: 'gap-2 px-5 py-8 items-center text-center', titulo: 'text-titulo', icone: 24 },
  pagina: { caixa: 'gap-3 px-6 py-16 items-center text-center', titulo: 'text-titulo', icone: 24 },
} as const

interface Propriedades {
  tipo: TipoDeVazio | 'carregando'
  titulo?: string
  detalhe?: string
  tamanho?: keyof typeof TAMANHO
  /** `h1` quando o estado é a página inteira: o título vira o título da tela. */
  nivel?: 'p' | 'h1'
  /** Ação opcional; no erro, o padrão é "tentar de novo". */
  acao?: { rotulo?: string; icone?: NomeDoIcone; aoAcionar: () => void }
  /** Só aparece quando o tipo não é `sem-permissao`: sem acesso, nada do conteúdo é revelado. */
  children?: ReactNode
}

/** Tudo o que não é número. Sempre em cinza: nenhum estado vazio usa verde. */
export function EstadoVazio({ tipo, titulo, detalhe, tamanho = 'secao', nivel: Titulo = 'p', acao, children }: Propriedades) {
  const medida = TAMANHO[tamanho]

  if (tipo === 'carregando') {
    return (
      <div data-vazio="carregando" className={`flex flex-col ${medida.caixa}`}>
        {Titulo === 'h1' && <h1 className="sr-only">{titulo ?? CARREGANDO}</h1>}
        <Esqueleto forma={tamanho === 'cartao' || tamanho === 'marca' ? 'numero' : 'cartao'} rotulo={titulo} />
      </div>
    )
  }

  const texto = titulo ?? TITULO_DO_VAZIO[tipo]
  const nota = tamanho === 'marca' ? detalhe : (detalhe ?? DETALHE_DO_VAZIO[tipo])

  return (
    <div
      data-vazio={tipo}
      role={tipo === 'erro' ? 'alert' : undefined}
      className={`flex flex-col text-cinza-texto ${medida.caixa}`}
    >
      <Titulo
        className={`inline-flex items-center gap-2 font-semibold ${
          Titulo === 'h1' ? 'text-cabecalho tracking-tight' : medida.titulo
        }`}
      >
        <Icone nome={ICONE[tipo]} tamanho={medida.icone} />
        {/* Em caixa própria: a primeira letra maiúscula não alcança o texto depois do ícone. */}
        <span className={Titulo === 'h1' ? 'inline-block first-letter:uppercase' : undefined}>{texto}</span>
      </Titulo>
      {nota && <p className="text-corpo text-suave">{nota}</p>}
      {tipo !== 'sem-permissao' && children}
      {acao && (
        <button type="button" className="botao-leve relative z-fixo mt-1 self-center" onClick={acao.aoAcionar}>
          <Icone nome={acao.icone ?? 'recarregar'} tamanho={16} />
          {acao.rotulo ?? TENTAR_DE_NOVO}
        </button>
      )}
    </div>
  )
}
