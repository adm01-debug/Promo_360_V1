import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { definirAoPerderSessao, supabase, type Session } from '../dados/cliente'
import { lerParametroDeTexto, lerParametroNumerico } from '../dados/parametros'
import { definirPeriodoPadrao } from '../dados/useRecorte'
import { registrarAcesso } from '../dados/registroDeAcesso'
import { usePermissoes } from '../dados/usePermissoes'
import { etapaDeAcesso, mensagemDeErroDeAcesso, type Etapa, type Usuario } from './acesso'
import { ContextoDeAcesso, type Acesso } from './contexto'
import {
  anotarSaida,
  identificarSessao,
  INATIVIDADE_PADRAO_MIN,
  paradaAlemDoPrazo,
  vigiarInatividade,
} from './inatividade'
import type { Permissoes } from './permissoes'

interface Estado {
  etapa: Etapa
  usuario: Usuario | null
}

const SEM_SESSAO: Estado = { etapa: 'sem_sessao', usuario: null }
const PRAZO_DO_REGISTRO_MS = 3000

/** Registra a saída enquanto ainda há sessão. Registro lento ou com erro não segura a saída. */
function registrarSaida(): Promise<unknown> {
  return Promise.race([
    registrarAcesso('saida').catch(() => console.error('registro de acesso (saida) não gravado')),
    new Promise((feito) => setTimeout(feito, PRAZO_DO_REGISTRO_MS)),
  ])
}

export function ProvedorDeAcesso({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(
    supabase ? { etapa: 'carregando', usuario: null } : SEM_SESSAO,
  )
  const [sessaoExpirada, setSessaoExpirada] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [acessoEncerrado, setAcessoEncerrado] = useState(false)
  const saidaPedida = useRef(false)
  const tinhaSessao = useRef(false)
  const entradaRegistrada = useRef<string | null>(null)
  const idDaSessao = useRef('')
  const saindoPorParada = useRef<Promise<void> | null>(null)

  // Encerra a sessão sem a pessoa pedir (banco recusou a sessão, conta desativada, tela parada):
  // /entrar mostra o motivo em vez de tratar como saída comum.
  const encerrar = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut({ scope: 'local' })
  }, [])

  const encerrarPorParada = useCallback(() => {
    saindoPorParada.current ??= (async () => {
      if (anotarSaida(idDaSessao.current)) await registrarSaida()
      // A tela fecha mesmo que o encerramento falhe (sem internet).
      setEstado(SEM_SESSAO)
      setSessaoExpirada(true)
      await encerrar()
    })().finally(() => {
      saindoPorParada.current = null
    })
    return saindoPorParada.current
  }, [encerrar])

  const avaliar = useCallback(async (sessao: Session | null) => {
    if (!supabase) return
    if (!sessao) {
      setEstado(SEM_SESSAO)
      return
    }
    const usuario: Usuario = { id: sessao.user.id, email: sessao.user.email ?? '' }
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (error || !data) {
      setErro('Não foi possível conferir a confirmação em duas etapas. Tente entrar de novo.')
      setEstado({ etapa: 'falha', usuario })
      return
    }
    idDaSessao.current = identificarSessao(sessao)
    // Sessão recuperada (aba reaberta) que ficou parada além do prazo não volta a abrir o painel.
    if (data.currentLevel === 'aal2' && paradaAlemDoPrazo(idDaSessao.current)) {
      void encerrarPorParada()
      return
    }
    setErro(null)
    setEstado({
      etapa: etapaDeAcesso(true, { atual: data.currentLevel, proximo: data.nextLevel }),
      usuario,
    })
  }, [encerrarPorParada])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'SIGNED_OUT') {
        if (tinhaSessao.current && !saidaPedida.current) setSessaoExpirada(true)
        saidaPedida.current = false
        entradaRegistrada.current = null
      } else if (evento === 'SIGNED_IN') {
        setSessaoExpirada(false)
        setAcessoEncerrado(false)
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
    if (estado.etapa === 'autenticado') await registrarSaida()
    const { error } = await supabase.auth.signOut()
    if (error) {
      saidaPedida.current = false
      setErro(`Não foi possível sair. ${mensagemDeErroDeAcesso(error)}`)
    } else {
      setErro(null)
    }
  }, [estado.etapa])

  const conferirDeNovo = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getSession()
    await avaliar(data.session)
  }, [avaliar])

  // Resposta 401 da API de dados: tenta renovar a sessão; se não der, ela terminou.
  const renovando = useRef(false)
  useEffect(() => {
    definirAoPerderSessao(() => {
      if (!supabase || renovando.current) return
      renovando.current = true
      void supabase.auth
        .refreshSession()
        .then(({ error }) => (error ? encerrar() : conferirDeNovo()))
        .finally(() => {
          renovando.current = false
        })
    })
    return () => definirAoPerderSessao(null)
  }, [encerrar, conferirDeNovo])

  const idAutenticado = estado.etapa === 'autenticado' ? (estado.usuario?.id ?? null) : null

  const aoLerPermissoes = useCallback(
    (permissoes: Permissoes) => {
      if (!permissoes.ativo) {
        // Conta desativada (revogação no mesmo dia): a tela sai sozinha e /entrar explica.
        setAcessoEncerrado(true)
        void encerrar()
        return
      }
      if (permissoes.perfil && idAutenticado && entradaRegistrada.current !== idAutenticado) {
        entradaRegistrada.current = idAutenticado
        void registrarAcesso('entrada')
      }
    },
    [encerrar, idAutenticado],
  )
  const { recarregar: recarregarPermissoes, ...permissoes } = usePermissoes(idAutenticado, aoLerPermissoes)

  // O painel abre no período que o dono escolheu (`periodo.padrao`).
  useEffect(() => {
    if (!idAutenticado) return
    let cancelado = false
    void lerParametroDeTexto('periodo.padrao').then((periodo) => {
      if (!cancelado) definirPeriodoPadrao(periodo)
    })
    return () => {
      cancelado = true
    }
  }, [idAutenticado])

  // Sem uso pelo tempo do parâmetro `sessao.inatividade_min`, a tela sai sozinha.
  useEffect(() => {
    if (!idAutenticado) return
    let desligar: (() => void) | undefined
    let cancelado = false
    void lerParametroNumerico('sessao.inatividade_min').then((minutos) => {
      if (cancelado) return
      desligar = vigiarInatividade(
        minutos && minutos > 0 ? minutos : INATIVIDADE_PADRAO_MIN,
        () => void encerrarPorParada(),
        window,
        idDaSessao.current,
      )
    })
    return () => {
      cancelado = true
      desligar?.()
    }
  }, [idAutenticado, encerrarPorParada])

  const valor = useMemo<Acesso>(
    () => ({
      etapa: estado.etapa,
      usuario: estado.usuario ? { ...estado.usuario, permissoes: permissoes.permissoes } : null,
      sessaoExpirada: sessaoExpirada && !acessoEncerrado,
      erro,
      sair,
      conferirDeNovo,
      permissoes,
      recarregarPermissoes,
      acessoEncerrado,
    }),
    // `permissoes` é recriado a cada render; as duas partes dele é que contam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [estado, sessaoExpirada, acessoEncerrado, erro, sair, conferirDeNovo, permissoes.situacao, permissoes.permissoes, recarregarPermissoes],
  )

  return <ContextoDeAcesso.Provider value={valor}>{children}</ContextoDeAcesso.Provider>
}
