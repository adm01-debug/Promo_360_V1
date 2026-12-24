-- Etapa 102: resumo das 8h (lado do banco). O texto é testado em supabase/functions/resumo-diario/index.test.ts.
-- Segunda 04/01/2027, terça 05/01/2027; sexta 01/01/2027 é feriado (fictício, no espelho).
begin;
set local search_path = extensions, pg_catalog;
select plan(13);
select teste.criar_personagens();
delete from alerta.entrega; delete from alerta.atencao; delete from alerta.resumo_enviado;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-01-01', 'Feriado nacional fictício', 'nacional', 'teste');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-12-01 08:00-03', 'em_implantacao');

select is((select schedule from cron.job where jobname = 'resumo-8h'), '0 10 * * 1-5', 'rotina resumo-8h: dias úteis, 10:00 UTC = 07:00 de São Paulo');

-- Dia sem nenhuma fonte: só "sem dado", nenhum número.
create temp table d as select alerta.dados_do_resumo(timestamptz '2027-01-05 08:00-03') as j;
select is((select count(*)::integer from d, jsonb_array_elements(j -> 'numeros') n where n ->> 'valor' is not null), 0, 'sem fonte, nenhum dos números traz valor');
select is((select string_agg(distinct n ->> 'estado', ',') from d, jsonb_array_elements(j -> 'numeros') n), 'sem_dado', 'todos saem como sem_dado');
select is((select jsonb_array_length(j -> 'numeros') from d), 4, 'quatro números herdados (Q80 tirou três)');
select is((select count(*)::integer from d where j::text ~* '(mensagens|contatos ativos|automa)'), 0, 'nada de mensagens, contatos ativos ou execuções de automação');
select is((select j -> 'contas_da_semana' from d), 'null'::jsonb, 'terça-feira não inclui contas da semana');
select is((select alerta.dados_do_resumo(timestamptz '2027-01-04 08:00-03') -> 'contas_da_semana' ->> 'rotulo'), 'Contas da semana', 'segunda-feira inclui contas da semana');

-- Valor da véspera não é reaproveitado; leitura recente entra.
select medida.gravar_valor('P01.F2.I01', medida.obter_recorte(), 'mes', date '2027-01-01', date '2027-01-31', 1000, null, 'BRL', 'simulador', timestamptz '2027-01-03 07:00-03');
select is((select alerta.dados_do_resumo(timestamptz '2027-01-05 08:00-03') -> 'numeros' -> 0 ->> 'estado'), 'sem_dado', 'leitura com mais de 24 horas não é reaproveitada');
select medida.gravar_valor('P01.F2.I01', medida.obter_recorte(), 'mes', date '2027-01-01', date '2027-01-31', 1200, null, 'BRL', 'simulador', timestamptz '2027-01-05 07:30-03');
select is((select alerta.dados_do_resumo(timestamptz '2027-01-05 08:00-03') -> 'numeros' -> 0 ->> 'valor'), '1200', 'leitura das últimas 24 horas entra com o valor');

-- Rotina: feriado não envia; dia útil enfileira uma vez, para o dono, em WhatsApp e e-mail.
select is(alerta.preparar_resumo(timestamptz '2027-01-01 08:00-03'), 'nao_enviado_feriado', 'feriado grava "não enviado: feriado"');
select is(alerta.preparar_resumo(timestamptz '2027-01-05 08:00-03'), 'enfileirado', 'dia útil enfileira o resumo');
select is((select string_agg(canal, ',' order by canal) from alerta.entrega where tipo = 'resumo' and dia = date '2027-01-05' and estado = 'pendente'),
          'email,whatsapp', 'para o dono, por WhatsApp e por e-mail');
select is(alerta.preparar_resumo(timestamptz '2027-01-05 08:05-03'), 'ja_registrado', 'uma vez por dia');

select * from finish();
rollback;
