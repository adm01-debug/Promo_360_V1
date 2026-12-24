import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { ehDev, ehMaster, podeAdministrar, podeVerPainel, SEM_PERMISSOES } from '../auth/permissoes'
import { Fundo } from '../design/Fundo'
import type { CorDoSemaforo } from '../design/estado'
import { useExemplo } from '../exemplo/contexto'
import { FaixaDeExemplo } from '../exemplo/FaixaDeExemplo'
import { ProvedorDeExemplo } from '../exemplo/ProvedorDeExemplo'
import { PAINEIS, type PainelDoCatalogo } from '../paineis/fichas'
import { Topo } from './Topo'
import { TrilhoLateral } from './TrilhoLateral'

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
  podeVer: (painel: PainelDoCatalogo) => boolean
  podeAdministrar: boolean
  estadoDoMenu: 'carregando' | 'ok' | 'erro'
  mostrarCatalogo: boolean
  email?: string | null
  erro: string | null
  aoSair: () => void
}) {
  const exemplo = useExemplo()
  const [recolhido, setRecolhido] = useState(trilhoGuardado)
  const liberados = PAINEIS.filter(props.podeVer)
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
      <Fundo />
      <TrilhoLateral
        podeVer={props.podeVer}
        ehMaster={props.podeAdministrar}
        estado={props.estadoDoMenu}
        mostrarCatalogo={props.mostrarCatalogo}
        email={props.email}
        recolhido={recolhido}
        semaforos={semaforos}
        aoSair={props.aoSair}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topo trilhoRecolhido={recolhido} aoAlternarTrilho={alternarTrilho} paineis={liberados} />
        {props.erro && (
          <p role="alert" className="mx-4 mt-4 rounded-controle bg-erro-fundo px-3 py-2 text-sm text-erro-texto">
            {props.erro}
          </p>
        )}
        <main className="mx-auto w-full max-w-[var(--largura-conteudo)] flex-1 px-4 py-4">
          <Outlet />
        </main>
        <FaixaDeExemplo />
      </div>
    </div>
  )
}

export function Casca() {
  const { usuario, erro, sair, permissoes: leitura } = useAcesso()
  // Enquanto a leitura não termina, ou se ela falhar, nada aparece no menu.
  const permissoes = leitura?.situacao === 'pronto' ? leitura.permissoes : SEM_PERMISSOES
  const estadoDoMenu = leitura?.situacao === 'carregando' ? 'carregando' : leitura?.situacao === 'pronto' ? 'ok' : 'erro'

  return (
    // O modo de exemplo é só do perfil master; a chave fica no topo e a faixa no pé de todas as telas.
    <ProvedorDeExemplo permitido={ehMaster(usuario ? { ...usuario, permissoes } : null)}>
      <Moldura
        podeVer={(painel) => podeVerPainel(permissoes, painel)}
        podeAdministrar={podeAdministrar(permissoes)}
        estadoDoMenu={estadoDoMenu}
        mostrarCatalogo={import.meta.env.DEV && ehDev(permissoes)}
        email={usuario?.email}
        erro={erro}
        aoSair={() => void sair()}
      />
    </ProvedorDeExemplo>
  )
}
