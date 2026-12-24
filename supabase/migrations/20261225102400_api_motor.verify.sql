-- Verifica 20261225102400_api_motor.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 8 then 'ok: as 5 leituras, a situação do motor e as 2 ações estão em api, liberadas só para sessão de usuário'
            else 'FALHOU: funções do motor em api fora do esperado, achadas ' || count(*) end
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'api' and p.proname in ('indicadores', 'entrada', 'alertas', 'atencao', 'semaforo', 'situacao_do_motor', 'marcar_atencao_vista', 'decidir_silencio')
  and has_function_privilege('authenticated', p.oid, 'execute') and not has_function_privilege('anon', p.oid, 'execute')
  and p.prosecdef and p.proconfig @> array['search_path=""'];

select case when count(*) = 1 and bool_and(tablename = 'sinal_critico')
            then 'ok: do motor, só alerta.sinal_critico está no canal em tempo real (alerta.ocorrencia não)'
            else 'FALHOU: tabelas do motor no canal em tempo real: ' || coalesce(string_agg(schemaname || '.' || tablename, ', '), 'nenhuma') end
from pg_publication_tables where pubname = 'supabase_realtime' and schemaname in ('alerta', 'medida', 'ingestao', 'config', 'acesso', 'nucleo');

select case when count(*) = 5 then 'ok: o sinal do canal leva só identificador, ocorrência, painel, marca de dono e hora'
            else 'FALHOU: alerta.sinal_critico com colunas a mais ou a menos: ' || count(*) end
from information_schema.columns where table_schema = 'alerta' and table_name = 'sinal_critico';

select case when relrowsecurity then 'ok: alerta.sinal_critico com RLS (vale no canal)' else 'FALHOU: alerta.sinal_critico sem RLS' end
from pg_class where oid = 'alerta.sinal_critico'::regclass;

select case when not has_function_privilege('authenticated', 'medida.ler_painel(integer, bigint, text, boolean)', 'execute')
            then 'ok: a leitura interna do painel não é chamada direto pela sessão' else 'FALHOU: medida.ler_painel liberada para sessão de usuário' end;
