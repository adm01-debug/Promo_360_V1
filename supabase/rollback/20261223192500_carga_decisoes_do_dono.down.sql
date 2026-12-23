-- Desfaz 20261223192500_carga_decisoes_do_dono.sql.
-- ATENÇÃO: tira as chaves da carga MESMO que o dono já tenha ajustado o valor (o histórico guarda o
-- valor anterior). Em produção, só com liberação dele.
select set_config('p360.motivo', 'reversão da carga da etapa 056', false);
delete from config.destinatario_aviso
 where grupo in ('posto_critico_descoberto', 'erro_integracao') and papel is not null;
delete from config.parametro where chave in ('periodo.padrao', 'periodo.comparacao', 'logistica.entrega_em_risco_dias', 'financeiro.conta_vencida_dias', 'comunicacao.cliente_sem_resposta_min', 'comunicacao.cliente_sem_resposta_grave_min', 'sistemas.fora_do_ar_min', 'sistemas.erro_integracao_min', 'posto.saida_curta_ignorada_min', 'resumo.hora', 'resumo.fuso', 'alerta.silencio_semanas_min', 'alerta.silencio_semanas_max', 'alerta.silencio_acerto_referencia_pct', 'furto.substituto_apos_min', 'furto.ninguem_viu_apos_min', 'acesso.desligado_conta_ativa_alerta_dias', 'estoque.volume_nao_localizado_h', 'logistica.envio_parado_h_util', 'ia.resumo_guarda_dias', 'visao.video_guarda_dias', 'atencao.maximo_itens', 'presenca.lista_min_apos_inicio', 'pessoas.reincidencia_atrasos_mes', 'comparacao.grupo_minimo', 'comparacao.amostra_minima', 'cruzamento.descarte_revisao_pct', 'sessao.inatividade_min');
select set_config('p360.motivo', '', false);
