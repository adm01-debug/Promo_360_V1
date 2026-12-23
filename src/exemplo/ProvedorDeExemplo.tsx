import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ContextoDeExemplo, type Exemplo } from './contexto'
import { definirModoDeExemplo, useChaveDeExemplo } from './modo'

interface Propriedades {
  /** Só o perfil master (`ehMaster`, em src/auth/permissoes.ts). */
  permitido: boolean
  children: ReactNode
}

/** Entrega os valores de exemplo à tela quando a chave está ligada e a pessoa é master. */
export function ProvedorDeExemplo({ permitido, children }: Propriedades) {
  const chave = useChaveDeExemplo()
  const ligado = permitido && chave
  const [exemplo, setExemplo] = useState<Exemplo | null>(null)

  // Perdeu o perfil com a chave ligada: desliga, para não religar sozinha se o perfil voltar.
  useEffect(() => {
    if (!permitido && chave) definirModoDeExemplo(false)
  }, [permitido, chave])

  // Os valores ficam num arquivo à parte, que só é baixado quando a chave é ligada.
  useEffect(() => {
    if (!ligado || exemplo) return
    let vigente = true
    void import('./dadosDeExemplo').then((modulo) => {
      if (vigente) setExemplo(modulo)
    })
    return () => {
      vigente = false
    }
  }, [ligado, exemplo])

  const valor = useMemo(() => ({ permitido, ligado, exemplo: ligado ? exemplo : null }), [permitido, ligado, exemplo])
  return <ContextoDeExemplo.Provider value={valor}>{children}</ContextoDeExemplo.Provider>
}
