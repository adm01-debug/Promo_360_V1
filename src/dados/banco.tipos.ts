// GERADO por `npm run db:tipos` a partir do esquema `api` do banco. Não edite à mão:
// mexeu em `api`, regenere na mesma PR (`npm run db:tipos:conferir` reprova a diferença).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "api": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            "parametros": {
                  Row: {
                    "chave": string,"descricao": string,"estado": string,"unidade": string | null,"valor": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                           "chave"?: string | null,"descricao"?: string | null,"estado"?: string | null,"unidade"?: string | null,"valor"?: Json | null
                         }
                        Update: {
                           "chave"?: string | null,"descricao"?: string | null,"estado"?: string | null,"unidade"?: string | null,"valor"?: Json | null
                         }
                        Relationships: [
                    
                  ]
                },"saude_fontes": {
                  Row: {
                    "atualizado_em": string,"critica": boolean,"desvio_relogio_s": number | null,"estado": string,"estagio": string,"falhas_seguidas": number,"fonte": string,"idade_dado_s": number | null,"idade_mediana_dia_s": number | null,"idade_pior_dia_s": number | null,"nome": string,"rotina_parada": boolean,"ultima_coleta_ok": string | null,"ultimo_dado_em": string | null,"ultimo_movimento": string | null,"ultimo_sinal_de_vida": string | null
                  }
                  ComputedFields: never
                  Insert: {
                           "atualizado_em"?: string | null,"critica"?: boolean | null,"desvio_relogio_s"?: number | null,"estado"?: string | null,"estagio"?: string | null,"falhas_seguidas"?: number | null,"fonte"?: string | null,"idade_dado_s"?: number | null,"idade_mediana_dia_s"?: number | null,"idade_pior_dia_s"?: number | null,"nome"?: string | null,"rotina_parada"?: boolean | null,"ultima_coleta_ok"?: string | null,"ultimo_dado_em"?: string | null,"ultimo_movimento"?: string | null,"ultimo_sinal_de_vida"?: string | null
                         }
                        Update: {
                           "atualizado_em"?: string | null,"critica"?: boolean | null,"desvio_relogio_s"?: number | null,"estado"?: string | null,"estagio"?: string | null,"falhas_seguidas"?: number | null,"fonte"?: string | null,"idade_dado_s"?: number | null,"idade_mediana_dia_s"?: number | null,"idade_pior_dia_s"?: number | null,"nome"?: string | null,"rotina_parada"?: boolean | null,"ultima_coleta_ok"?: string | null,"ultimo_dado_em"?: string | null,"ultimo_movimento"?: string | null,"ultimo_sinal_de_vida"?: string | null
                         }
                        Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "abertura":
{ Args: { "p_codigo": string,"p_dimensao": string,"p_limite"?: number,"p_painel": number,"p_periodo"?: Json,"p_recorte"?: Json }; Returns: {
              "chave": string,"fonte": string,"gerado_em": string,"n_amostra": number,"referencia_abrir": string,"rotulo": string,"sentido": string,"total": number,"unidade": string,"valor": number
            }[]
                           },
"admin_definir_destinatario":
{ Args: { "p_destinatario": Json,"p_motivo": string }; Returns: string
                           },
"admin_definir_excecao_pessoa":
{ Args: { "p_excecao": Json,"p_motivo": string }; Returns: string
                           },
"admin_definir_limite":
{ Args: { "p_motivo": string,"p_nome_limite": string,"p_regra_codigo": string,"p_unidade": string,"p_valor": number }; Returns: string
                           },
"admin_definir_meta":
{ Args: { "p_indicador_codigo": string,"p_motivo": string,"p_periodo": string,"p_recorte": Json,"p_tipo": string,"p_valor": number }; Returns: string
                           },
"admin_definir_parametro":
{ Args: { "p_chave": string,"p_motivo": string,"p_valor": Json }; Returns: undefined
                           },
"admin_definir_regra_posto":
{ Args: { "p_motivo": string,"p_regra": Json }; Returns: string
                           },
"admin_desligar_chave":
{ Args: { "p_codigo": string,"p_motivo": string }; Returns: undefined
                           },
"admin_historico":
{ Args: { "p_deslocamento"?: number,"p_limite"?: number,"p_tabela"?: string }; Returns: {
              "autor_id": string,"autor_perfil": string,"id": number,"motivo": string,"operacao": string,"quando": string,"registro": string,"tabela": string,"valor_anterior": Json,"valor_novo": Json
            }[]
                           },
"admin_liberar_dado_sensivel":
{ Args: { "p_motivo": string,"p_tipo": string,"p_usuario": string }; Returns: undefined
                           },
"admin_liberar_painel":
{ Args: { "p_motivo": string,"p_painel": number,"p_usuario": string }; Returns: undefined
                           },
"admin_ligar_chave":
{ Args: { "p_codigo": string,"p_motivo": string,"p_parecer_autor": string,"p_parecer_data": string,"p_parecer_referencia": string,"p_termo_ciencia_data": string,"p_termo_ciencia_referencia": string }; Returns: undefined
                           },
"admin_marcar_coordenador_comercial":
{ Args: { "p_marcado": boolean,"p_motivo": string,"p_usuario": string }; Returns: undefined
                           },
"admin_pedidos_recuperacao":
{ Args: { "p_deslocamento"?: number,"p_limite"?: number }; Returns: {
              "atendido_em": string,"atendido_por": string,"estado": string,"id": number,"nome_exibicao": string,"pedido_em": string,"usuario_id": string
            }[]
                           },
"admin_registrar_troca_autenticador":
{ Args: { "p_motivo": string,"p_usuario": string }; Returns: undefined
                           },
"admin_registro_acesso":
{ Args: { "p_deslocamento"?: number,"p_limite"?: number,"p_usuario"?: string }; Returns: {
              "alvo_pessoa_id": string,"id": number,"nivel_aal": string,"painel": number,"quando": string,"tipo": string,"usuario_id": string
            }[]
                           },
"admin_revogar_dado_sensivel":
{ Args: { "p_motivo": string,"p_tipo": string,"p_usuario": string }; Returns: undefined
                           },
"admin_revogar_painel":
{ Args: { "p_motivo": string,"p_painel": number,"p_usuario": string }; Returns: undefined
                           },
"admin_usuarios":
{ Args: { "p_deslocamento"?: number,"p_limite"?: number }; Returns: {
              "ativo": boolean,"criado_em": string,"dados_sensiveis": (string)[],"eh_coordenador_comercial": boolean,"motivo_inativo": string,"nome_exibicao": string,"paineis": (number)[],"perfil": string,"pessoa_id": string,"usuario_id": string
            }[]
                           },
"administracao_acessos":
{ Args: { "p_ate"?: string,"p_desde"?: string,"p_deslocamento"?: number,"p_limite"?: number,"p_usuario"?: string }; Returns: {
              "alvo_nome": string,"id": number,"nivel_aal": string,"painel": number,"quando": string,"tipo": string,"usuario_nome": string,"usuario_perfil": string
            }[]
                           },
"administracao_alertas":
{ Args: { "p_painel": number }; Returns: {
              "codigo": string,"com_desfecho": number,"confirmados": number,"disparos": number,"fase": string,"ligada_a_numero": boolean,"limites": Json,"nome": string,"quando_avisar": string,"seguranca_fisica": boolean,"silencio_fim_maximo": string,"silencio_inicio": string,"texto_regra": string
            }[]
                           },
"administracao_chaves":
{ Args: Record<PropertyKey, never>; Returns: {
              "assinaram": number,"codigo": string,"descricao": string,"ligada": boolean,"ligada_em": string,"parecer_autor": string,"parecer_data": string,"parecer_referencia": string,"pessoas": number,"termo_ciencia_data": string,"termo_ciencia_referencia": string
            }[]
                           },
"administracao_definir_meta_okr":
{ Args: { "p_meta": number,"p_motivo": string,"p_painel": number,"p_sentido": string,"p_trecho": string,"p_unidade": string }; Returns: undefined
                           },
"administracao_definir_papel":
{ Args: { "p_motivo": string,"p_papel": string,"p_setor": string }; Returns: undefined
                           },
"administracao_destinatarios":
{ Args: Record<PropertyKey, never>; Returns: {
              "ativo": boolean,"canal": string,"escalona_apos_min": number,"grupo": string,"id": string,"modo": string,"ordem": number,"papel": string,"pessoa_id": string,"pessoa_nome": string,"regra_codigo": string,"regra_nome": string,"resolvido": boolean
            }[]
                           },
"administracao_excecoes":
{ Args: Record<PropertyKey, never>; Returns: {
              "alerta_apos_min": number,"detalhe_onde_esteve": boolean,"id": string,"motivo": string,"pausas_previstas": Json,"pessoa_id": string,"pessoa_nome": string,"quem_ve": (string)[],"sinais_em_posto": (string)[],"tolerancia_saida_curta_min": number,"vigente_ate": string,"vigente_de": string,"zonas_validas": (string)[]
            }[]
                           },
"administracao_grupos_de_aviso":
{ Args: Record<PropertyKey, never>; Returns: {
              "dono_alcancavel": boolean,"grupo": string,"regras": number,"regras_na_hora": number
            }[]
                           },
"administracao_historico":
{ Args: { "p_ate"?: string,"p_autor"?: string,"p_desde"?: string,"p_deslocamento"?: number,"p_limite"?: number,"p_tabela"?: string }; Returns: {
              "autor_nome": string,"autor_perfil": string,"id": number,"motivo": string,"operacao": string,"quando": string,"registro": string,"registro_nome": string,"tabela": string,"valor_anterior": Json,"valor_novo": Json
            }[]
                           },
"administracao_metas":
{ Args: { "p_painel": number,"p_periodo": string }; Returns: {
              "editavel": boolean,"indicador_codigo": string,"mudou_motivo": string,"mudou_quando": string,"mudou_quem": string,"nome": string,"origem": string,"sentido": string,"unidade": string,"valor": number,"valor_anterior": number
            }[]
                           },
"administracao_opcoes":
{ Args: Record<PropertyKey, never>; Returns: {
              "escala": string,"id": string,"nome": string,"tipo": string
            }[]
                           },
"administracao_papeis":
{ Args: Record<PropertyKey, never>; Returns: {
              "papel": string,"pessoa_nome": string,"setor_id": string,"setor_nome": string
            }[]
                           },
"administracao_parametros":
{ Args: Record<PropertyKey, never>; Returns: {
              "chave": string,"descricao": string,"estado": string,"fonte": string,"mudou_motivo": string,"mudou_quando": string,"mudou_quem": string,"tipo": string,"unidade": string,"valor": Json,"valor_anterior": Json
            }[]
                           },
"administracao_regras_posto":
{ Args: Record<PropertyKey, never>; Returns: {
              "alerta_apos_min": number,"cargo_id": string,"cargo_nome": string,"detalhe_onde_esteve": boolean,"efetivo_minimo": number,"id": string,"pausas_previstas": Json,"quem_ve": (string)[],"setor_id": string,"setor_nome": string,"sinais_em_posto": (string)[],"tolerancia_saida_curta_min": number,"trilhas": (string)[],"vigente_ate": string,"vigente_de": string,"zonas_validas": (string)[]
            }[]
                           },
"alertas":
{ Args: { "p_painel": number }; Returns: {
              "aberta_em": string,"atualizada_em": string,"desfecho": string,"em_silencio": boolean,"estado": string,"fonte": string,"gravidade": string,"id": number,"limite_usado": number,"nivel": string,"nome": string,"olhado_em": string,"referencia_abrir": string,"regra": string,"segundo_sinal_estado": string,"setor": string,"valor_observado": number
            }[]
                           },
"atencao":
{ Args: Record<PropertyKey, never>; Returns: {
              "atualizado_em": string,"desde": string,"fonte": string,"gravidade": string,"id": number,"mais": number,"painel": number,"posicao": number,"quantidade": number,"referencia_abrir": string,"titulo": string,"visto_em": string
            }[]
                           },
"canal_anonimo":
{ Args: { "p_painel": number }; Returns: {
              "desfecho": string,"gerado_em": string,"mes": string,"quantidade": number
            }[]
                           },
"casos":
{ Args: { "p_codigo": string,"p_limite"?: number,"p_painel": number,"p_periodo"?: Json,"p_recorte"?: Json }; Returns: {
              "aberto": boolean,"cliente": string,"fonte": string,"gerado_em": string,"pessoa": string,"quando": string,"referencia_abrir": string,"tipo": string,"total": number,"unidade": string,"valor": number
            }[]
                           },
"comparar_pessoas":
{ Args: { "p_painel": number,"p_periodo"?: Json,"p_pessoas": (string)[],"p_recorte"?: Json }; Returns: {
              "codigo": string,"estado": string,"fonte": string,"gerado_em": string,"grupo": string,"grupo_tamanho": number,"media_grupo": number,"melhor_grupo": number,"n_amostra": number,"nome": string,"periodo_inicio": string,"pessoa": string,"pessoa_nome": string,"posicao": number,"sentido": string,"unidade": string,"valor": number
            }[]
                           },
"dados_do_resumo":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"decidir_silencio":
{ Args: { "p_decisao": string,"p_motivo": string,"p_regra": string }; Returns: undefined
                           },
"dimensoes":
{ Args: { "p_painel": number }; Returns: {
              "dimensao": string,"dono": string,"nome": string,"opcoes": number
            }[]
                           },
"dimensoes_do_numero":
{ Args: { "p_codigo": string,"p_painel": number }; Returns: {
              "dimensao": string,"nome": string
            }[]
                           },
"enderecos_das_fontes":
{ Args: Record<PropertyKey, never>; Returns: {
              "fonte": string,"url_fila": string,"url_tarefas": string
            }[]
                           },
"entrada":
{ Args: { "p_painel": number,"p_periodo"?: Json,"p_recorte"?: Json }; Returns: {
              "codigo": string,"comparacao": Json,"estado": string,"familia": string,"fonte": string,"fonte_estado": string,"gerado_em": string,"meta": Json,"n_amostra": number,"na_entrada": boolean,"nome": string,"periodo_fim": string,"periodo_inicio": string,"periodo_tipo": string,"referencia_abrir": string,"sentido": string,"unidade": string,"valido_ate": string,"valor": number
            }[]
                           },
"ficha_colaborador":
{ Args: { "p_periodo"?: Json,"p_pessoa": string }; Returns: Json
                           },
"indicadores":
{ Args: { "p_painel": number,"p_periodo"?: Json,"p_recorte"?: Json }; Returns: {
              "codigo": string,"comparacao": Json,"estado": string,"familia": string,"fonte": string,"fonte_estado": string,"gerado_em": string,"meta": Json,"n_amostra": number,"na_entrada": boolean,"nome": string,"periodo_fim": string,"periodo_inicio": string,"periodo_tipo": string,"referencia_abrir": string,"sentido": string,"unidade": string,"valido_ate": string,"valor": number
            }[]
                           },
"linha_do_dia":
{ Args: { "p_dia"?: string,"p_pessoa": string }; Returns: {
              "estado": string,"fim": string,"fonte": string,"gerado_em": string,"inicio": string,"trilha": string
            }[]
                           },
"linha_do_pedido":
{ Args: { "p_pedido": string }; Returns: {
              "espera_min": number,"etapa": string,"fonte": string,"gerado_em": string,"inicio": string,"referencia_abrir": string,"rotulo": string,"total_min": number,"trabalhado_min": number,"voltas": number
            }[]
                           },
"marcar_atencao_vista":
{ Args: { "p_item": number }; Returns: undefined
                           },
"minhas_permissoes":
{ Args: Record<PropertyKey, never>; Returns: {
              "ativo": boolean,"dados_sensiveis": (string)[],"paineis": (number)[],"perfil": string,"pode_administrar": boolean
            }[]
                           },
"okr_metas":
{ Args: { "p_painel": number }; Returns: {
              "indicador_codigo": string,"meta": number,"sentido": string,"trecho": string,"unidade": string
            }[]
                           },
"opcoes_filtro":
{ Args: { "p_dimensao"?: string,"p_painel": number,"p_recorte"?: Json }; Returns: {
              "chave": string,"departamento": string,"dimensao": string,"rotulo": string
            }[]
                           },
"painel":
{ Args: { "p_painel": number }; Returns: Json
                           },
"pedir_troca_autenticador":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"previsao_confianca":
{ Args: Record<PropertyKey, never>; Returns: {
              "codigo": string,"dado_minimo": string,"degrau": string,"dia_compromisso": string,"dono": string,"erro_pct": number,"faixa_dentro": number,"faixa_total": number,"falta_para_subir": string,"ganho_sobre_simples": number,"horizonte": string,"medicoes": number,"medido_em": string,"mudanca_7d_pct": number,"nome": string,"pior_que_simples": boolean,"situacao": string,"vies_pct": number
            }[]
                           },
"previsoes":
{ Args: { "p_empresa"?: string,"p_painel": number }; Returns: {
              "alvo_fim": string,"cenario": string,"codigo": string,"dado_minimo": string,"data_previsao": string,"dono": string,"erro_pct": number,"estimado": number,"explicacao_ref": string,"faixa_max": number,"faixa_min": number,"faixa_texto": string,"fato": number,"fonte": string,"gerado_em": string,"horizonte": string,"medicoes": number,"meses_que_faltam": number,"meta": number,"metodo": string,"nome": string,"pergunta": string,"pior_que_simples": boolean,"selo": string,"situacao": string,"unidade": string,"valor": number,"valor_anterior": number
            }[]
                           },
"proximo_lote_de_avisos":
{ Args: { "p_limite"?: number }; Returns: Json
                           },
"registrar_acesso":
{ Args: { "p_alvo"?: string,"p_painel"?: number,"p_tipo": string }; Returns: undefined
                           },
"registrar_envio_de_aviso":
{ Args: { "p_entrega": number,"p_erro"?: string,"p_resultado": string }; Returns: string
                           },
"registrar_erro_da_tela":
{ Args: { "p_contagem": number,"p_mensagem": string,"p_ocorrido_em": string,"p_rota": string,"p_tipo": string,"p_versao": string }; Returns: undefined
                           },
"registrar_evento":
{ Args: { "p_corpo"?: Json,"p_correlacao_id"?: string,"p_dialeto"?: string,"p_evento_id": string,"p_fonte": string,"p_ocorrido_em": string,"p_tipo": string,"p_versao": string }; Returns: string
                           },
"semaforo":
{ Args: Record<PropertyKey, never>; Returns: {
              "atualizado_em": string,"cor": string,"desde": string,"empresa": string,"fonte": string,"meta": number,"motivo": string,"numero_chave": string,"painel": number,"valor": number
            }[]
                           },
"serie":
{ Args: { "p_codigo": string,"p_dias"?: number,"p_painel": number,"p_recorte"?: Json }; Returns: {
              "dia": string,"n_amostra": number,"periodo_tipo": string,"unidade": string,"valor": number
            }[]
                           },
"situacao_do_motor":
{ Args: Record<PropertyKey, never>; Returns: {
              "avaliado_em": string,"fontes_ligadas": number,"recalculado_em": string,"regras_em_silencio": number,"regras_liberadas": number
            }[]
                           },
"termos_pendentes":
{ Args: { "p_chave": string,"p_pessoas": (string)[] }; Returns: {
              "pessoa": string
            }[]
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "api">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "api": {
          Enums: {
            
          }
        }
} as const
