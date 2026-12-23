import { useCallback, useEffect, useState } from 'react'
import { SEM_PERMISSOES, type EstadoDasPermissoes, type Perfil, type Permissoes } from '../auth/permissoes'
import { supabase } from './cliente'

const PERFIS: readonly string[] = ['master', 'dev', 'leitor']

/** Lê `api.minhas_permissoes()`. Conta sem cadastro no painel volta sem nada liberado. */
export async function lerPermissoes(): Promise<Permissoes> {
  if (!supabase) throw new Error('ambiente não configurado')
  const { data, error } = await supabase.rpc('minhas_permissoes')
  if (error) throw new Error(`leitura das permissões falhou (${error.code})`)
  const linha = data[0]
  if (!linha) return SEM_PERMISSOES
  return {
    perfil: PERFIS.includes(linha.perfil) ? (linha.perfil as Perfil) : null,
    paineis: linha.paineis,
    dadosSensiveis: linha.dados_sensiveis,
    podeAdministrar: linha.pode_administrar,
    ativo: linha.ativo,
  }
}

interface Leitura extends EstadoDasPermissoes {
  /** De quem é esta leitura e de qual tentativa: resposta de outro usuário ou tentativa é descartada. */
  usuarioId: string | null
  tentativa: number
}

const CARREGANDO: EstadoDasPermissoes = { situacao: 'carregando', permissoes: SEM_PERMISSOES }

/**
 * Permissões do usuário que entrou. Enquanto carrega e quando a leitura falha, nada fica liberado.
 * Trocar de usuário ou sair descarta a leitura anterior.
 */
export function usePermissoes(
  usuarioId: string | null,
  aoLer?: (permissoes: Permissoes) => void,
  ler: () => Promise<Permissoes> = lerPermissoes,
): EstadoDasPermissoes & { recarregar: () => void } {
  const [leitura, setLeitura] = useState<Leitura>({ ...CARREGANDO, usuarioId: null, tentativa: 0 })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    if (!usuarioId) return
    let descartada = false
    ler().then(
      (permissoes) => {
        if (descartada) return
        setLeitura({ situacao: 'pronto', permissoes, usuarioId, tentativa })
        aoLer?.(permissoes)
      },
      () => {
        if (!descartada) setLeitura({ situacao: 'erro', permissoes: SEM_PERMISSOES, usuarioId, tentativa })
      },
    )
    return () => {
      descartada = true
    }
  }, [usuarioId, tentativa, ler, aoLer])

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])

  const emDia = usuarioId !== null && leitura.usuarioId === usuarioId && leitura.tentativa === tentativa
  const estado = emDia ? { situacao: leitura.situacao, permissoes: leitura.permissoes } : CARREGANDO
  return { ...estado, recarregar }
}
