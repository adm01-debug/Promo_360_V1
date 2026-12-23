import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAcesso } from '../auth/contexto'
import { ehDev, podeAdministrar, podeVerPainel, SEM_PERMISSOES } from '../auth/permissoes'
import { Fundo } from '../design/Fundo'
import { PAINEIS } from '../paineis/fichas'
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

export function Casca() {
  const { usuario, erro, sair, permissoes: leitura } = useAcesso()
  // Enquanto a leitura não termina, ou se ela falhar, nada aparece no menu.
  const permissoes = leitura?.situacao === 'pronto' ? leitura.permissoes : SEM_PERMISSOES
  const estadoDoMenu = leitura?.situacao === 'carregando' ? 'carregando' : leitura?.situacao === 'pronto' ? 'ok' : 'erro'
  const [recolhido, setRecolhido] = useState(trilhoGuardado)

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
    <div className="flex min-h-screen">
      <Fundo />
      <TrilhoLateral
        podeVer={(painel) => podeVerPainel(permissoes, painel)}
        ehMaster={podeAdministrar(permissoes)}
        estado={estadoDoMenu}
        mostrarCatalogo={import.meta.env.DEV && ehDev(permissoes)}
        email={usuario?.email}
        recolhido={recolhido}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topo
          aoSair={() => void sair()}
          trilhoRecolhido={recolhido}
          aoAlternarTrilho={alternarTrilho}
          paineis={PAINEIS.filter((painel) => podeVerPainel(permissoes, painel))}
        />
        {erro && (
          <p role="alert" className="mx-8 mt-4 rounded-controle bg-erro-fundo px-3 py-2 text-sm text-erro-texto">
            {erro}
          </p>
        )}
        <main className="flex-1 px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
