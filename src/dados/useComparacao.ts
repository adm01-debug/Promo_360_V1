// Comparação entre pessoas e linha do dia: as duas só existem com a chave legal ligada e para o dono.
// A tela pergunta antes (sem ler dado nenhum) e só mostra o controle quando o banco permitiria.
// Nada aqui relê sozinho: cada leitura de pessoa fica registrada como acesso a dado sensível.
import { useEffect, useState } from 'react'
import { supabase } from './cliente'
import { falhaDoBanco, FalhaDeLeitura } from './leituraDoMotor'

/**
 * Chama a comparação sem pessoa nenhuma: o banco confere painel, chave e perfil antes da lista, e só
 * responde "lista inválida" (22023) a quem poderia comparar. Qualquer outra resposta: não mostrar.
 */
export async function podeComparar(painel: number): Promise<boolean> {
  if (!supabase) return false
  const { error } = await supabase.rpc('comparar_pessoas', { p_painel: painel, p_pessoas: [] })
  return error?.code === '22023'
}

/** Pede o dia de ninguém: sem permissão o banco recusa (42501); com ela devolve vazio. */
export async function podeVerLinhaDoDia(): Promise<boolean> {
  if (!supabase) return false
  const { error } = await supabase.rpc('linha_do_dia', { p_pessoa: '' })
  return !error
}

/** `false` até o banco dizer que sim. */
export function usePermitido(tentar: boolean, chave: string, perguntar: () => Promise<boolean>): boolean {
  const [resposta, setResposta] = useState<{ chave: string; permitido: boolean } | null>(null)
  useEffect(() => {
    if (!tentar) return
    let descartada = false
    perguntar().then(
      (permitido) => !descartada && setResposta({ chave, permitido }),
      () => !descartada && setResposta({ chave, permitido: false }),
    )
    return () => {
      descartada = true
    }
    // `perguntar` é descrita pela chave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tentar, chave])
  return tentar && resposta?.chave === chave && resposta.permitido
}

export interface LinhaComparada {
  codigo: string
  nome: string
  unidade: string | null
  sentido: string | null
  pessoa: string
  pessoaNome: string
  valor: number | null
  posicao: number | null
  grupo: string
  grupoTamanho: number
  mediaGrupo: number | null
  melhorGrupo: number | null
  estado: string
  fonte: string
  geradoEm: string
}

export async function compararPessoas(painel: number, pessoas: readonly string[], periodo: string, empresa: string): Promise<LinhaComparada[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('comparar_pessoas', {
    p_painel: painel,
    p_pessoas: [...pessoas],
    p_periodo: { periodo },
    p_recorte: { empresa },
  })
  if (error) throw falhaDoBanco('comparação entre pessoas', error.code)
  return data.map((l) => ({
    codigo: l.codigo,
    nome: l.nome,
    unidade: l.unidade,
    sentido: l.sentido,
    pessoa: l.pessoa,
    pessoaNome: l.pessoa_nome,
    valor: l.valor,
    posicao: l.posicao,
    grupo: l.grupo,
    grupoTamanho: l.grupo_tamanho,
    mediaGrupo: l.media_grupo,
    melhorGrupo: l.melhor_grupo,
    estado: l.estado,
    fonte: l.fonte,
    geradoEm: l.gerado_em,
  }))
}

/** Destas pessoas, quem ainda não assinou o termo que a chave exige. Banco sem a função (migration por aplicar): ninguém. */
export async function termosPendentes(chave: 'comparacao_entre_pessoas' | 'linha_do_dia_individual', pessoas: readonly string[]): Promise<string[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('termos_pendentes', { p_chave: chave, p_pessoas: [...pessoas] })
  if (error?.code === 'PGRST202') return []
  if (error) throw falhaDoBanco('termo de ciência', error.code)
  return data.map((l) => l.pessoa)
}

export interface TrechoDoBanco {
  trilha: string
  estado: string
  inicio: string
  fim: string
  fonte: string
}

export async function lerLinhaDoDia(pessoa: string, dia: string): Promise<TrechoDoBanco[]> {
  if (!supabase) throw new FalhaDeLeitura('ambiente não configurado', 'falha')
  const { data, error } = await supabase.rpc('linha_do_dia', { p_pessoa: pessoa, p_dia: dia })
  if (error) throw falhaDoBanco('linha do dia', error.code)
  return data.map((l) => ({ trilha: l.trilha, estado: l.estado, inicio: l.inicio, fim: l.fim, fonte: l.fonte }))
}
