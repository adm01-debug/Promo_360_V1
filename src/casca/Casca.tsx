import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { ehDev, ehMaster, podeVerPainel, SEM_PERMISSOES } from '../auth/permissoes'
import { Aviso } from '../design/Aviso'
import { BarreiraDeErro } from '../design/BarreiraDeErro'
import { Fundo } from '../design/Fundo'
import type { Permissoes } from '../auth/permissoes'
import type { CorDoSemaforo } from '../design/estado'
import { useExemplo } from '../exemplo/contexto'
import { FaixaDeExemplo } from '../exemplo/FaixaDeExemplo'
import { ProvedorDeExemplo } from '../exemplo/ProvedorDeExemplo'
import { temBanco } from '../dados/leituraDoMotor'
import { useOpcoes } from '../dados/useFiltros'
import { ultimaColeta, useSaudeFontes } from '../dados/useSaudeFontes'
import { PAINEIS } from '../paineis/fichas'
import { Topo } from './Topo'
import { TrilhoLateral } from './TrilhoLateral'
import { useJanelaEstreita } from './useJanelaEstreita'

const CHAVE_DO_TRILHO = 'promo360.trilho'

function trilhoGuardado(): boolean {
  try {
    return localStorage.getItem(CHAVE_DO_TRILHO) === 'recolhido'
  } catch {
    return false
  }
}

/** A casca por dentro do provedor de exemplo: é aqui que o trilho recebe as cores de demonstração. */
function Moldura(props: {
  permissoes: Permissoes
  estadoDoMenu: 'carregando' | 'ok' | 'erro'
  mostrarCatalogo: boolean
  email?: string | null
  erro: string | null
  aoRecarregar?: () => void
  aoSair: () => void
}) {
  const exemplo = useExemplo()
  const { pathname } = useLocation()
  // As empresas emissoras vêm do filtro `empresa` do banco (painel 1); sem lista, o topo usa as do painel aberto.
  const podeVerEmpresas = !exemplo && temBanco && podeVerPainel(props.permissoes, 1)
  const listaDeEmpresas = useOpcoes(podeVerEmpresas ? 1 : null, ['empresa'], {})
  const asEmpresas = (listaDeEmpresas.dados.empresa ?? []).map((o) => ({ id: o.chave, nome: o.rotulo }))
  // A hora da última coleta vem da saúde das fontes (painel 13); sem permissão, o topo diz que os dados aguardam implantação.
  const podeVerSaude = !exemplo && temBanco && podeVerPainel(props.permissoes, 13)
  const saude = useSaudeFontes(podeVerSaude)
  const atualizadoEm = ultimaColeta(saude.fontes)
  const [guardado, setRecolhido] = useState(trilhoGuardado)
  const estreita = useJanelaEstreita()
  const recolhido = guardado || estreita
  const liberados = PAINEIS.filter((painel) => podeVerPainel(props.permissoes, painel))
  const semaforos: Record<string, CorDoSemaforo> | undefined = exemplo
    ? Object.fromEntries(liberados.map((painel) => [painel.slug, exemplo.semaforoDeExemplo(painel.slug)]))
    : undefined

  function alternarTrilho() {
    setRecolhido((atual) => {
      try {
        localStorage.setItem(CHAVE_DO_TRILHO, atual ? 'aberto' : 'recolhido')
      } catch {
        // sem armazenamento a escolha vale só para esta sessão
      }
      return !atual
    })
  }

  return (
    <div data-casca className="flex min-h-screen p-[var(--moldura-borda)]">
      <a
        href="#conteudo"
        className="botao-leve sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-aviso focus:px-4"
      >
        Pular para o conteúdo
      </a>
      <Fundo />
      <TrilhoLateral
        permissoes={props.permissoes}
        estado={props.estadoDoMenu}
        mostrarCatalogo={props.mostrarCatalogo}
        email={props.email}
        recolhido={recolhido}
        semaforos={semaforos}
        aoRecarregar={props.aoRecarregar}
        aoSair={props.aoSair}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topo
          trilhoRecolhido={recolhido}
          aoAlternarTrilho={alternarTrilho}
          paineis={liberados}
          empresas={asEmpresas.length > 0 ? asEmpresas : undefined}
          atualizadoEm={atualizadoEm}
          podeVerAlertas={podeVerPainel(props.permissoes, 1)}
        />
        {props.erro && (
          <Aviso className="mx-4 mt-4">{props.erro}</Aviso>
        )}
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-conteudo flex-1 px-4 py-4 outline-none">
          <BarreiraDeErro chave={pathname}>
            <Outlet />
          </BarreiraDeErro>
        </main>
        <FaixaDeExemplo />
      </div>
    </div>
  )
}

export function Casca() {
  const { usuario, erro, sair, permissoes: leitura, recarregarPermissoes } = useAcesso()
  // Enquanto a leitura não termina, ou se ela falhar, nada aparece no menu.
  const permissoes = leitura?.situacao === 'pronto' ? leitura.permissoes : SEM_PERMISSOES
  const estadoDoMenu = leitura?.situacao === 'carregando' ? 'carregando' : leitura?.situacao === 'pronto' ? 'ok' : 'erro'

  return (
    // O modo de exemplo é só do perfil master; a chave fica no topo e a faixa no pé de todas as telas.
    <ProvedorDeExemplo permitido={ehMaster(usuario ? { ...usuario, permissoes } : null)}>
      <Moldura
        permissoes={permissoes}
        estadoDoMenu={estadoDoMenu}
        mostrarCatalogo={import.meta.env.DEV && ehDev(permissoes)}
        email={usuario?.email}
        erro={erro}
        aoRecarregar={recarregarPermissoes}
        aoSair={() => void sair()}
      />
    </ProvedorDeExemplo>
  )
}
