-- Etapa 056 · lote F2-3 · os valores iniciais que o dono já decidiu, cada um com a sua fonte.
-- `on conflict do nothing`: reaplicar nunca sobrescreve o que o dono ajustou na administração.
-- Estado `a_confirmar` com valor = o valor vale por ora e espera a palavra final (aqui, do advogado).
-- Nenhum nome de pessoa entra na carga: destinatário é papel; o substituto do alerta de furto (Q78)
-- é cadastrado pelo dono na administração, pela chave do colaborador.
-- Verificação: 20261223192500_carga_decisoes_do_dono.verify.sql · Reversão: supabase/rollback/20261223192500_carga_decisoes_do_dono.down.sql

select set_config('p360.motivo', 'carga inicial: decisões do dono (etapa 056)', false);

insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('periodo.padrao', '"este_mes"'::jsonb, null, 'Período com que o painel abre.', 'Q29/Q30', 'vigente', true),
  ('periodo.comparacao', '["mes_anterior", "meta"]'::jsonb, null, 'Contra o que o período é comparado ao abrir.', 'Q29/Q30', 'vigente', true),
  ('logistica.entrega_em_risco_dias', '2'::jsonb, 'dias', 'Entrega em risco: a quantos dias do prazo.', 'Q29/Q30', 'vigente', false),
  ('financeiro.conta_vencida_dias', '7'::jsonb, 'dias', 'Conta vencida há mais de quantos dias vira alerta.', 'Q29/Q30', 'vigente', false),
  ('comunicacao.cliente_sem_resposta_min', '15'::jsonb, 'min', 'Cliente sem resposta: avisa depois de quantos minutos, em horário útil.', 'Q29/Q30 e Q82', 'vigente', false),
  ('comunicacao.cliente_sem_resposta_grave_min', '30'::jsonb, 'min', 'Cliente sem resposta: marca grave depois de quantos minutos, em horário útil. Vale sobre a regra antiga de 1 hora (RN-16).', 'Q82', 'vigente', false),
  ('sistemas.fora_do_ar_min', '5'::jsonb, 'min', 'Sistema fora do ar há mais de quantos minutos vira alerta.', 'Q29/Q30', 'vigente', false),
  ('sistemas.erro_integracao_min', '30'::jsonb, 'min', 'Erro de integração há mais de quantos minutos sai pelo Zapp para a TI.', 'Q68', 'vigente', false),
  ('posto.saida_curta_ignorada_min', '5'::jsonb, 'min', 'Saída do posto de até quantos minutos é ignorada.', 'Q43', 'vigente', false),
  ('resumo.hora', '"08:00"'::jsonb, null, 'Hora do resumo diário (dias úteis).', 'Q15', 'vigente', false),
  ('resumo.fuso', '"America/Sao_Paulo"'::jsonb, null, 'Fuso do resumo diário.', 'Q15', 'vigente', false),
  ('alerta.silencio_semanas_min', '2'::jsonb, 'semanas', 'Tempo mínimo em que um alerta novo aparece só dentro do painel.', 'Q67', 'vigente', false),
  ('alerta.silencio_semanas_max', '4'::jsonb, 'semanas', 'Tempo máximo do período de silêncio.', 'Q67', 'vigente', false),
  ('alerta.silencio_acerto_referencia_pct', '80'::jsonb, '%', 'Referência de acerto para o dono liberar um alerta para o WhatsApp (8 de cada 10). O dono libera alerta a alerta.', 'Q79', 'vigente', false),
  ('furto.substituto_apos_min', '10'::jsonb, 'min', 'Alerta de risco de furto sem leitura do dono: depois de quantos minutos vai ao substituto cadastrado na administração.', 'Q78', 'vigente', false),
  ('furto.ninguem_viu_apos_min', '30'::jsonb, 'min', 'Alerta de risco de furto sem leitura: depois de quantos minutos o painel marca "ninguém viu".', 'Q78', 'vigente', false),
  ('acesso.desligado_conta_ativa_alerta_dias', '0'::jsonb, 'dias', 'Conta ativa de quem foi desligado vira alerta em quantos dias (0 = no mesmo dia).', 'Q84', 'vigente', false),
  ('estoque.volume_nao_localizado_h', '2'::jsonb, 'h', 'Volume não localizado há mais de quantas horas vira alerta. Ajustável.', 'Q85', 'vigente', false),
  ('logistica.envio_parado_h_util', '24'::jsonb, 'h úteis', 'Envio parado há mais de quantas horas úteis vira alerta. Ajustável.', 'Q85', 'vigente', false),
  ('ia.resumo_guarda_dias', '30'::jsonb, 'dias', 'Dias de guarda do texto dos resumos por IA; depois é apagado. Vale até o advogado dar o prazo definitivo.', 'Q81', 'a_confirmar', false),
  ('visao.video_guarda_dias', '30'::jsonb, 'dias', 'Dias de guarda de vídeo do Visão; o trecho ligado a um alerta fica até o caso ser encerrado. A confirmar com o advogado.', 'Q89', 'a_confirmar', false),
  ('atencao.maximo_itens', '7'::jsonb, 'itens', 'Máximo de itens em "Precisa da sua atenção", um por causa.', 'regras comuns das fichas (espinha, seção 3.1)', 'vigente', true),
  ('presenca.lista_min_apos_inicio', '30'::jsonb, 'min', 'A lista de presença sai quantos minutos depois do início de cada escala.', 'regras comuns das fichas (espinha, seção 3.2)', 'vigente', false),
  ('pessoas.reincidencia_atrasos_mes', '3'::jsonb, 'atrasos', 'A partir de quantos atrasos no mês conta como reincidência.', 'regras comuns das fichas', 'vigente', false),
  ('comparacao.grupo_minimo', '5'::jsonb, 'pessoas', 'Tamanho mínimo do grupo para comparar pessoas.', 'Q41', 'vigente', false),
  ('comparacao.amostra_minima', '20'::jsonb, 'registros', 'Amostra mínima para um indicador entrar na comparação.', 'Q41', 'vigente', false),
  ('cruzamento.descarte_revisao_pct', '30'::jsonb, '%', 'Acima de quantos por cento de indícios descartados a regra é revista.', 'Q42', 'vigente', false),
  ('sessao.inatividade_min', '30'::jsonb, 'min', 'Sem uso por quantos minutos a tela sai sozinha.', 'proposta inicial', 'proposta_inicial', true)
on conflict (chave) do nothing;

-- Quem recebe os dois grupos de aviso já decididos. Imediato, pelo WhatsApp (Q15).
-- Posto crítico descoberto (Q63): o dono, o coordenador do setor e o coordenador de RH.
-- Erro de integração (Q68): a TI.
insert into config.destinatario_aviso (grupo, papel, canal, modo) values
  ('posto_critico_descoberto', 'dono', 'whatsapp', 'imediato'),
  ('posto_critico_descoberto', 'coordenador_do_setor', 'whatsapp', 'imediato'),
  ('posto_critico_descoberto', 'coordenador_rh', 'whatsapp', 'imediato'),
  ('erro_integracao', 'ti', 'whatsapp', 'imediato')
on conflict on constraint destinatario_unico do nothing;

select set_config('p360.motivo', '', false);
