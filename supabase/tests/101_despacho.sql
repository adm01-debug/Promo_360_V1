-- Etapa 101: despacho da fila de avisos (lado do banco). A edge enviar-aviso é testada em
-- supabase/functions/enviar-aviso/index.test.ts com um Zapp simulado.
begin;
set local search_path = extensions, pg_catalog;
select plan(13);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
create temp table rec (geral bigint, pessoa bigint);
insert into rec values (medida.obter_recorte(), medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem'));
create function pg_temp.abrir(p_regra text, p_recorte bigint) returns bigint language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, p_recorte, r.painel, c.nivel, 9, 5, 'critico', 'ativo', p_regra, 'simulador'
  from alerta.regra r, medida.recorte c where r.codigo = p_regra and c.id = p_recorte
  returning id;
$$;
create function pg_temp.chamadas() returns bigint language sql as $$ select count(*) from net.http_request_queue $$;
create temp table antes as select pg_temp.chamadas() as n;

select is(alerta.despachar_fila() ->> 'resultado', 'fila_vazia', 'fila vazia: a rotina não faz nada');
select is(pg_temp.chamadas(), (select n from antes), 'e gera 0 chamadas à edge');

-- Porta sem endereço: o aviso fica "sem canal", só no painel, e nada é chamado.
select alerta.enfileirar(pg_temp.abrir('A-P07-G0-01', (select geral from rec)));
select is(alerta.despachar_fila() ->> 'resultado', 'sem_canal', 'porta de envio sem endereço: resultado sem_canal');
select is((select estado || ' · ' || erro from alerta.entrega), 'aguardando_porta · sem canal: porta de envio aguardando implantação',
          'a entrega fica aguardando_porta, com "sem canal" registrado');
select is(pg_temp.chamadas(), (select n from antes), 'nenhuma chamada foi feita');

-- O que a edge recebe: só chave do DP, canal, modelo e variáveis.
update alerta.entrega set estado = 'pendente', proxima_tentativa_em = now();
select teste.entrar_como_servico();
create temp table lote as select api.proximo_lote_de_avisos(10) as l;
select teste.sair();
select is((select l -> 0 ->> 'dp_colaborador_id' || ' · ' || (l -> 0 ->> 'modelo') || ' · ' || (l -> 0 ->> 'canal') from lote),
          'dp-ficticio-master · alerta_critico · whatsapp', 'o lote leva a chave do DP do destinatário, o modelo e o canal');
select is((select estado from alerta.entrega), 'enviando', 'e a entrega fica marcada como enviando');

-- Seis novas tentativas (1, 2, 4, 8, 16 e 32 minutos) e depois falhou.
create temp table passos (n integer, estado text, espera_min integer);
do $$
declare v_id bigint := (select id from alerta.entrega); v_estado text;
begin
  for n in 1..7 loop
    v_estado := alerta.registrar_envio(v_id, 'falhou', 'Zapp simulado respondeu 500');
    insert into passos select n, v_estado, round(extract(epoch from (proxima_tentativa_em - clock_timestamp())) / 60)::integer from alerta.entrega where id = v_id;
  end loop;
end $$;
select is((select string_agg(espera_min::text, ',' order by n) from passos where estado = 'pendente'), '1,2,4,8,16,32', 'falha repetida segue os 6 intervalos');
select is((select estado from passos where n = 7), 'falhou', 'depois da sexta nova tentativa fica como falhou');
select is(alerta.registrar_envio((select id from alerta.entrega), 'entregue'), 'entregue', 'envio confirmado pelo Zapp vira entregue');

-- Regra por pessoa: modelo sem nome e sem setor.
update config.chave set ligada = false where false;
select alerta.enfileirar(pg_temp.abrir('A-P12-G5-01', (select pessoa from rec)));
select is((select alerta.proximo_lote(10) -> 0 ->> 'modelo'), 'alerta_pessoa', 'regra por pessoa usa o modelo sem nome');
select is((select texto from alerta.modelo_aviso where codigo = 'alerta_pessoa'), 'Promo 360 · {alerta} · {hora}. Detalhe só no painel: {link}',
          'modelo de regra por pessoa: só o alerta, a hora e o link');

select teste.entrar('master');
select throws_ok($$ select api.proximo_lote_de_avisos(1) $$, '42501', null, 'sessão de usuário não lê a fila de avisos');
select teste.sair();

select * from finish();
rollback;
