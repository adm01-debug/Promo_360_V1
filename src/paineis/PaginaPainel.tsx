// Página genérica de painel: decide o estado da página (não encontrado, sem permissão, carregando,
// erro, aguardando implantação) e, com a ficha em mãos, entrega o desenho ao MoldeDePainel.
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { podeVerPainel } from '../auth/permissoes'
import { FalhaAoLerFicha, obterFicha, type FichaObtida } from '../dados/fonteDasFichas'
import { EstadoVazio } from '../design/EstadoVazio'
import { Superficie } from '../design/Superficie'
import { CARREGANDO } from '../design/textosDeEstado'
import { useTituloDaPagina } from '../useTituloDaPagina'
import { PAINEIS, painelPorSlug, type PainelDoCatalogo } from './fichas'
import { MoldeDePainel } from './MoldeDePainel'
import { FICHA_PELO_BANCO, NAO_FOI_POSSIVEL_LER, PAINEL_NAO_ENCONTRADO } from './textos'

type Carga = { chave: string; obtida: FichaObtida } | { chave: string; erro: string; semPermissao: boolean }

/** Sem a ficha (a porta do banco ainda não foi publicada): só o nome do painel e o estado, em cinza. */
function PainelAguardando({ painel }: { painel: PainelDoCatalogo }) {
  return (
    <article data-painel={painel.n} className="mx-auto flex w-full max-w-conteudo flex-col gap-6">
      <h1 className="text-cabecalho font-semibold tracking-tight">{painel.nome}</h1>
      <Superficie>
        <EstadoVazio tipo="aguardando-implantacao" tamanho="pagina" detalhe={FICHA_PELO_BANCO} />
      </Superficie>
    </article>
  )
}

function PainelCarregado({ painel, areas }: { painel: PainelDoCatalogo; areas: readonly PainelDoCatalogo[] }) {
  const [tentativa, setTentativa] = useState(0)
  const [carga, setCarga] = useState<Carga | null>(null)
  const chave = `${painel.slug}#${tentativa}`

  useEffect(() => {
    let vigente = true
    obterFicha(painel.n).then(
      (obtida) => vigente && setCarga({ chave, obtida }),
      (falha: unknown) =>
        vigente &&
        setCarga({
          chave,
          erro: falha instanceof Error ? falha.message : String(falha),
          semPermissao: falha instanceof FalhaAoLerFicha && falha.motivo === 'sem-permissao',
        }),
    )
    return () => {
      vigente = false
    }
  }, [painel, chave])

  if (!carga || carga.chave !== chave) {
    return (
      <Superficie>
        <EstadoVazio tipo="carregando" tamanho="pagina" nivel="h1" titulo={`${CARREGANDO}: painel ${painel.nome}`} />
      </Superficie>
    )
  }
  if ('erro' in carga) {
    // O banco recusou (permissão retirada depois de a tela carregar): nada do painel é revelado.
    if (carga.semPermissao) {
      return (
        <Superficie>
          <EstadoVazio tipo="sem-permissao" tamanho="pagina" nivel="h1" />
        </Superficie>
      )
    }
    return (
      <Superficie>
        <EstadoVazio
          tipo="erro"
          tamanho="pagina"
          nivel="h1"
          titulo={NAO_FOI_POSSIVEL_LER}
          detalhe={carga.erro}
          acao={{ aoAcionar: () => setTentativa((n) => n + 1) }}
        />
      </Superficie>
    )
  }
  if (carga.obtida.estado !== 'pronta') return <PainelAguardando painel={painel} />
  return <MoldeDePainel ficha={carga.obtida.ficha} areas={areas} />
}

export function PaginaPainel() {
  const { slug } = useParams()
  const { permissoes } = useAcesso()
  const painel = painelPorSlug(slug)
  const liberado = painel !== undefined && podeVerPainel(permissoes?.permissoes, painel)
  // Sem acesso, nem a aba diz o nome do painel.
  useTituloDaPagina(!painel ? 'Página não encontrada' : liberado ? painel.nome : 'Sem acesso')

  if (!painel) {
    return (
      <Superficie>
        <EstadoVazio tipo="sem-dado" tamanho="pagina" nivel="h1" titulo={PAINEL_NAO_ENCONTRADO} />
      </Superficie>
    )
  }
  // Sem acesso, nada do painel é revelado: nem o nome.
  if (!liberado) {
    return (
      <Superficie>
        <EstadoVazio tipo="sem-permissao" tamanho="pagina" nivel="h1" />
      </Superficie>
    )
  }
  return <PainelCarregado painel={painel} areas={PAINEIS.filter((p) => podeVerPainel(permissoes?.permissoes, p))} />
}
