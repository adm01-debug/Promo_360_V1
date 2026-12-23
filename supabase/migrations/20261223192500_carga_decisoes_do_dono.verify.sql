-- Verifica 20261223192500_carga_decisoes_do_dono.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
-- Confere que as chaves existem e têm fonte; não confere o valor, que o dono pode ter ajustado.
select case when count(*) = 28 then 'ok: as 28 chaves da carga existem'
            else 'FALHOU: esperadas 28 chaves da carga, achadas ' || count(*) end
from config.parametro where chave in ('periodo.padrao', 'periodo.comparacao', 'logistica.entrega_em_risco_dias', 'financeiro.conta_vencida_dias', 'comunicacao.cliente_sem_resposta_min', 'comunicacao.cliente_sem_resposta_grave_min', 'sistemas.fora_do_ar_min', 'sistemas.erro_integracao_min', 'posto.saida_curta_ignorada_min', 'resumo.hora', 'resumo.fuso', 'alerta.silencio_semanas_min', 'alerta.silencio_semanas_max', 'alerta.silencio_acerto_referencia_pct', 'furto.substituto_apos_min', 'furto.ninguem_viu_apos_min', 'acesso.desligado_conta_ativa_alerta_dias', 'estoque.volume_nao_localizado_h', 'logistica.envio_parado_h_util', 'ia.resumo_guarda_dias', 'visao.video_guarda_dias', 'atencao.maximo_itens', 'presenca.lista_min_apos_inicio', 'pessoas.reincidencia_atrasos_mes', 'comparacao.grupo_minimo', 'comparacao.amostra_minima', 'cruzamento.descarte_revisao_pct', 'sessao.inatividade_min');

select case when count(*) = 0 then 'ok: nenhum parâmetro sem fonte'
            else 'FALHOU: ' || count(*) || ' parâmetro(s) sem fonte' end
from config.parametro where fonte is null or btrim(fonte) = '';

select case when count(*) = 0 then 'ok: nenhum parâmetro vigente sem valor'
            else 'FALHOU: parâmetro vigente sem valor: ' || string_agg(chave, ', ') end
from config.parametro where valor is null and estado <> 'a_confirmar';

select case when count(*) = 3 then 'ok: três destinatários do grupo posto_critico_descoberto (Q63)'
            else 'FALHOU: esperados 3 destinatários de posto_critico_descoberto, achados ' || count(*) end
from config.destinatario_aviso where grupo = 'posto_critico_descoberto' and papel in ('dono', 'coordenador_do_setor', 'coordenador_rh');

select case when count(*) >= 1 then 'ok: a TI recebe o grupo erro_integracao (Q68)'
            else 'FALHOU: falta o destinatário ti do grupo erro_integracao' end
from config.destinatario_aviso where grupo = 'erro_integracao' and papel = 'ti';

select case when count(*) = 0 then 'ok: nenhum destinatário da carga aponta para pessoa'
            else 'FALHOU: destinatário de grupo da carga com pessoa fixa' end
from config.destinatario_aviso
where grupo in ('posto_critico_descoberto', 'erro_integracao') and pessoa_id is not null and ordem = 1;
