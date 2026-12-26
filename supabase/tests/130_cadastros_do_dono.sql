-- Etapas 115 e 121: pessoas, setores e empresas entram pela porta do dono, e só por ela.
begin;
set local search_path = extensions, pg_catalog;
select plan(31);
select teste.criar_personagens();

create function pg_temp.receber(p_cadastros jsonb, p_fonte text default 'dp', p_itens jsonb default '[]', p_atraso interval default '0') returns text language plpgsql as $$
declare v_pedido bigint := nextval('net.http_request_queue_id_seq'); v_id bigint; v text; v_g text := to_char((clock_timestamp() - p_atraso) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"');
begin
  insert into net._http_response (id, status_code, content, timed_out) values (v_pedido, 200,
    jsonb_build_object('contrato_versao', '1.4', 'fonte', p_fonte, 'gerado_em', v_g, 'sinal_de_vida', v_g, 'itens', p_itens, 'cadastros', p_cadastros)::text, false);
  insert into ingestao.execucao_coleta (fonte, pedido_net_id, respondida_em, status_http, disparada_em) values (p_fonte, v_pedido, clock_timestamp(), 200, clock_timestamp()) returning id into v_id;
  v := ingestao.processar_carga(v_id);
  return v || coalesce(' ' || (select string_agg(r.motivo || ':' || r.campo, ',' order by r.id) from ingestao.rejeitado r where r.execucao_id = v_id), '');
end $$;
create function pg_temp.pessoa(p_chave text) returns text language sql as $$
  select p.nome_exibicao || '|' || coalesce(s.nome_exibicao, '-') || '|' || coalesce(c.nome_exibicao, '-') || '|' || coalesce(g.chave_dp, '-') || '|' || p.situacao
  from nucleo.pessoa_ref p left join nucleo.setor s on s.id = p.setor_id left join nucleo.cargo c on c.id = p.cargo_id left join nucleo.pessoa_ref g on g.id = p.chefe_pessoa_id
  where p.chave_dp = p_chave $$;
insert into ingestao.contrato (fonte, versao, esquema, vigente_desde) values ('dp', '1', 'indicadores-360.v1', current_date), ('finance', '1', 'indicadores-360.v1', current_date),
  ('fast', '1', 'indicadores-360.v1', current_date) on conflict do nothing;
update medida.indicador set fonte = 'dp', unidade = 'faltas' where codigo = 'P10.F1.I02';

create temp table carga as select jsonb_build_object(
  'unidades', '[{"chave":"rio-verde","nome":"Rio Verde"}]'::jsonb,
  'setores', '[{"chave":"gravacao-laser","nome":"Laser","pai":"gravacao-x","unidade":"rio-verde"},{"chave":"gravacao-x","nome":"Gravação X","unidade":"rio-verde","coordenador":"c1"}]'::jsonb,
  'cargos', '[{"chave":"operador","nome":"Operador","setor":"gravacao-x"}]'::jsonb,
  'pessoas', '[{"chave":"c2","nome":"Pessoa Dois","setor":"gravacao-x","cargo":"operador","unidade":"rio-verde","chefe":"c1","situacao":"ativo"},{"chave":"c1","nome":"Pessoa Um","setor":"gravacao-x"}]'::jsonb,
  'postos', '[{"chave":"laser-1","nome":"Laser 1","setor":"gravacao-x","tipo":"fixo_bancada","critico":true,"titular":"c2","vigente_de":"2027-01-01"}]'::jsonb,
  'coberturas', '[{"posto":"laser-1","cobre":"c1","coberta":"c2","ordem":1,"vigente_de":"2027-01-01"}]'::jsonb,
  'escalas', '[{"chave":"e1","alvo_tipo":"setor","alvo":"gravacao-x","dias_semana":[1,2,3,4,5],"hora_inicio":"07:00","hora_fim":"17:00","intervalo_inicio":"12:00","intervalo_fim":"13:00","vigente_de":"2026-01-01"}]'::jsonb,
  'feriados', '[{"data":"2027-08-05","nome":"Aniversário da cidade","ambito":"municipal","unidade":"rio-verde"}]'::jsonb,
  'termos', '[{"pessoa":"c2","versao":"termo-1","assinado_em":"2026-12-01"}]'::jsonb) as c;

-- Cadastro e número na mesma leitura: a falta da pessoa nova já casa.
select is(pg_temp.receber((select c from carga), 'dp', jsonb_build_array(jsonb_build_object('codigo', 'P10.F1.I02',
  'recorte', '{"empresa":null,"setor":"gravacao-x","pessoa":"c2","cliente":null,"ramo":null,"produto":null}'::jsonb,
  'periodo', jsonb_build_object('tipo', 'dia', 'inicio', current_date, 'fim', current_date), 'valor', 1, 'unidade', 'faltas'))), 'ok', 'a primeira leitura do DP entra inteira');
select is((select itens_aceitos from ingestao.execucao_coleta order by id desc limit 1), 1, 'e o número da pessoa que acabou de chegar é aceito');
select is(pg_temp.pessoa('c2'), 'Pessoa Dois|Gravação X|Operador|c1|ativo', 'pessoa com setor, cargo e chefe, mesmo com o chefe depois na lista');
select is((select p.chave_origem from nucleo.setor s join nucleo.setor p on p.id = s.setor_pai_id where s.chave_origem = 'gravacao-laser'), 'gravacao-x', 'setor pai que vem depois também casa');
select is((select hora_inicio || ' ' || origem from nucleo.escala_vigente((select id from nucleo.pessoa_ref where chave_dp = 'c2'), date '2027-01-05')), '07:00:00 setor', 'a escala do setor passa a valer para a pessoa');
select ok(nucleo.eh_feriado(date '2027-08-05', (select id from nucleo.unidade where chave_origem = 'rio-verde')), 'feriado de Rio Verde');
select ok(not nucleo.eh_feriado(date '2027-08-05', (select id from nucleo.unidade where chave_origem = 'sao-paulo')), 'que não vale para São Paulo');
select is((select versao from nucleo.termo_ciencia_ref t join nucleo.pessoa_ref p on p.id = t.pessoa_id where p.chave_dp = 'c2'), 'termo-1', 'assinatura do termo');
select is((select count(*) from nucleo.cobertura_ref c join nucleo.posto_ref p on p.id = c.posto_id where p.chave_origem = 'laser-1'), 1::bigint, 'quem cobre o posto');

-- Repetir não muda nada nem duplica.
create temp table antes as select (select max(recebido_em) from nucleo.pessoa_ref where chave_dp = 'c2') as r;
select is(nucleo.guardar_cadastros('dp', (select max(id) from ingestao.execucao_coleta), (select c from carga), clock_timestamp()), 0, 'a mesma lista de novo: nenhuma linha mexida');
select is((select count(*) from nucleo.cobertura_ref c join nucleo.posto_ref p on p.id = c.posto_id where p.chave_origem = 'laser-1'), 1::bigint, 'nem cobertura duplicada');

-- Mudança, saída e ordem.
select is(pg_temp.receber('{"pessoas":[{"chave":"c2","nome":"Pessoa Dois","setor":"gravacao-laser","situacao":"desligado"}]}'), 'ok', 'mudou de setor e foi desligada');
select is(pg_temp.pessoa('c2'), 'Pessoa Dois|Laser|-|-|desligado', 'o que o DP deixou de dizer (cargo, chefe) sai; a pessoa continua no histórico');
select is(pg_temp.receber('{"pessoas":[]}'), 'ok', 'lista vazia');
select is((select count(*) from nucleo.pessoa_ref where chave_dp in ('c1', 'c2')), 2::bigint, 'não apaga ninguém');
select is(pg_temp.receber('{"pessoas":[{"chave":"c2","nome":"Nome Velho","situacao":"ativo"}]}', 'dp', '[]', interval '1 hour'), 'ok', 'leitura atrasada');
select is(pg_temp.pessoa('c2'), 'Pessoa Dois|Laser|-|-|desligado', 'não desfaz a mais nova');
select is(pg_temp.receber('{"feriados":[{"data":"2027-08-05","nome":"Aniversário da cidade","ambito":"municipal","unidade":"rio-verde","removido":true}]}'), 'ok', 'feriado retirado');
select ok(not nucleo.eh_feriado(date '2027-08-05', (select id from nucleo.unidade where chave_origem = 'rio-verde')), 'deixa de contar');

-- O que não serve é recusado sozinho.
select is(pg_temp.receber('{"pessoas":[{"chave":"c3","nome":"Três","cpf":"000"},{"chave":"c4","nome":"Quatro"}]}'), 'ok dado_proibido:cadastros.pessoas', 'CPF não entra…');
select is((select string_agg(chave_dp, ',') from nucleo.pessoa_ref where chave_dp in ('c3', 'c4')), 'c4', '…e a pessoa seguinte entra');
select is(pg_temp.receber('{"pessoas":[{"chave":"c5","nome":"Cinco","setor":"nao-existe"}]}'), 'ok chave_nao_casa:cadastros.pessoas.setor', 'setor desconhecido: não casa por nome');
select is(pg_temp.receber('{"pessoas":[{"chave":"c4","nome":"Quatro","chefe":"c4"}]}'), 'ok chave_nao_casa:cadastros.pessoas.chefe', 'ninguém chefia a si mesmo');
select is(pg_temp.receber('{"pessoas":[{"chave":"c4","nome":"Quatro","situacao":"em-saude"}]}'), 'ok esquema_invalido:cadastros.pessoas', 'situação fora da lista (motivo de saúde) não entra');
select is(pg_temp.receber('{"escalas":[{"chave":"e2","alvo_tipo":"setor","alvo":"gravacao-x","dias_semana":["x"],"hora_inicio":"7h","hora_fim":"17:00","vigente_de":"2026-01-01"}]}'), 'ok esquema_invalido:cadastros.escalas', 'escala malformada');
select is(pg_temp.receber('{"salarios":[{"chave":"c2"}]}'), 'ok dado_proibido:cadastros', 'cadastro que não existe no contrato');
select is(pg_temp.receber('{"pessoas":[{"chave":"c9","nome":"Nove"}]}', 'fast'), 'ok dado_proibido:cadastros.pessoas', 'outro sistema não cadastra pessoa');
select is(pg_temp.receber('{"empresas":[{"chave":"e-dp","nome":"X"}]}'), 'ok dado_proibido:cadastros.empresas', 'nem o DP cadastra empresa');
select is(pg_temp.receber('{"empresas":[{"chave":"emp-1","nome":"Empresa Um"},{"chave":"emp-2","nome":"Empresa Dois"},{"chave":"emp-3","nome":"Empresa Três"}]}', 'finance'), 'ok', 'o Finance manda as três emissoras');
select teste.entrar('master');
select is((select string_agg(chave, ',' order by chave) from api.opcoes_filtro(4, 'empresa') where chave like 'emp-_'), 'emp-1,emp-2,emp-3', 'e o seletor de empresa passa a mostrá-las');
select teste.sair();
select is((select count(*) from ingestao.rejeitado where codigo ~ 'Pessoa|Três|Cinco'), 0::bigint, 'nenhum nome de pessoa no registro de recusas');
select * from finish();
rollback;
