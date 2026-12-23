import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { etapaDeAcesso, mensagemDeErroDeAcesso, type Etapa, type Usuario } from './acesso'
import { ContextoDeAcesso, type Acesso } from './contexto'

interface Estado {
  etapa: Etapa
  usuario: Usuario | null
}

const SEM_SESSAO: Estado = { etapa: 'sem_sessao', usuario: null }

export function ProvedorDeAcesso({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(
    supabase ? { etapa: 'carregando', usuario: null } : SEM_SESSAO,
  )
  const [sessaoExpirada, setSessaoExpirada] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const saidaPedida = useRef(false)
  const tinhaSessao = useRef(false)

  const avaliar = useCallback(async (sessao: Session | null) => {
    if (!supabase) return
    if (!sessao) {
      setEstado(SEM_SESSAO)
      return
    }
    const usuario: Usuario = { id: sessao.user.id, email: sessao.user.email ?? '' }
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (error || !data) {
      setErro('Não foi possível conferir a confirmação em duas etapas.')
      setEstado({ etapa: 'falha', usuario })
      return
    }
    setErro(null)
    setEstado({
      etapa: etapaDeAcesso(true, { atual: data.currentLevel, proximo: data.nextLevel }),
      usuario,
    })
  }, [])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'SIGNED_OUT') {
        if (tinhaSessao.current && !saidaPedida.current) setSessaoExpirada(true)
        saidaPedida.current = false
      } else if (evento === 'SIGNED_IN') {
        setSessaoExpirada(false)
      }
      tinhaSessao.current = sessao !== null
      // O cliente do Supabase não pode ser chamado de dentro deste aviso (trava a fila interna).
      setTimeout(() => void avaliar(sessao), 0)
    })
    return () => data.subscription.unsubscribe()
  }, [avaliar])

  const sair = useCallback(async () => {
    if (!supabase) return
    saidaPedida.current = true
    const { error } = await supabase.auth.signOut()
    if (error) {
      saidaPedida.current = false
      setErro(`Não foi possível sair. ${mensagemDeErroDeAcesso(error)}`)
    } else {
      setErro(null)
    }
  }, [])

  const conferirDeNovo = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getSession()
    await avaliar(data.session)
  }, [avaliar])

  const valor = useMemo<Acesso>(
    () => ({ ...estado, sessaoExpirada, erro, sair, conferirDeNovo }),
    [estado, sessaoExpirada, erro, sair, conferirDeNovo],
  )

  return <ContextoDeAcesso.Provider value={valor}>{children}</ContextoDeAcesso.Provider>
}
