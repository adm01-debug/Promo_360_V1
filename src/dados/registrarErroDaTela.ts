import { supabase } from './cliente'
import type { VersaoPublicada } from '../versaoPublicada'

export type RelatoDeErro = {
  ocorrido_em: string
  rota: string
  tipo: string
  mensagem: string
  versao: string
  contagem: number
}

export async function registrarErroDaTela(relato: RelatoDeErro): Promise<void> {
  if (!supabase) return
  try {
    const { error } = await supabase.rpc('registrar_erro_da_tela', {
      p_ocorrido_em: relato.ocorrido_em,
      p_rota: relato.rota,
      p_tipo: relato.tipo,
      p_mensagem: relato.mensagem,
      p_versao: relato.versao,
      p_contagem: relato.contagem,
    })
    if (error) console.error(`erro da tela não gravado: ${error.code}`)
  } catch (e) {
    console.error('erro da tela não gravado: rede')
  }
}