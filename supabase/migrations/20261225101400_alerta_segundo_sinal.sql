-- Etapa 096 · lote F4-2 · segundo sinal de outro sistema e gravidade.
-- alerta.regra_segundo_sinal liga a regra aos indicadores de OUTRA fonte que a confirmam, em janela de
-- 24 horas. Achou: a ocorrência sobe um nível (painel → resumo → crítico). Fonte do segundo sinal ainda
-- não ligada: não chega a crítico e a ocorrência fica marcada "aguardando implantação".
-- As fichas descrevem o segundo sinal em texto livre: o mapa para indicadores não é gerável e nasce vazio;
-- cada linha entra por cadastro (administração, F9) quando as duas fontes estiverem ligadas.
-- Verificação: 20261225101400_alerta_segundo_sinal.verify.sql · Reversão: supabase/rollback/20261225101400_alerta_segundo_sinal.down.sql

create table alerta.regra_segundo_sinal (
  regra text not null references alerta.regra (codigo) on delete cascade,
  indicador text not null references medida.indicador (codigo),
  comparacao text not null default 'maior' check (comparacao in ('maior', 'maior_igual', 'menor', 'menor_igual')),
  limite numeric not null default 0,
  janela_horas integer not null default 24 check (janela_horas between 1 and 168),
  primary key (regra, indicador)
);
comment on table alerta.regra_segundo_sinal is 'Indicadores de outra fonte que confirmam uma regra de segundo sinal, com a janela de busca (24 horas por padrão).';
alter table alerta.regra_segundo_sinal enable row level security;
grant select on table alerta.regra_segundo_sinal to authenticated;
grant select on table alerta.regra_segundo_sinal to service_role;
create policy duas_etapas on alerta.regra_segundo_sinal as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on alerta.regra_segundo_sinal for select to authenticated
  using (exists (select 1 from alerta.regra r where r.codigo = regra));

-- Situação do mapa por regra: quem não precisa, quem já tem e quem ainda espera o cadastro.
create view alerta.situacao_segundo_sinal with (security_invoker = true) as
select r.codigo, r.painel, r.nome, r.segundo_sinal_texto,
       case when r.tipo <> 'segundo_sinal' then 'nao_precisa'
            when exists (select 1 from alerta.regra_segundo_sinal s where s.regra = r.codigo) then 'mapeado'
            else 'a_mapear' end as situacao
from alerta.regra r;
comment on view alerta.situacao_segundo_sinal is 'Por regra: segundo sinal não precisa, mapeado ou a mapear (texto da ficha ainda sem indicador ligado).';
grant select on alerta.situacao_segundo_sinal to authenticated, service_role;

create or replace function alerta.buscar_segundo_sinal(p_ocorrencia bigint) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_o alerta.ocorrencia;
  v_r alerta.regra;
  v_sinal record;
  v_tem_mapa boolean;
  v_alguma_ligada boolean;
begin
  perform ingestao.exigir_rotina();
  select o.* into v_o from alerta.ocorrencia o where o.id = p_ocorrencia for update;
  if not found or v_o.encerrada_em is not null or v_o.segundo_sinal_em is not null then
    return false;
  end if;
  select r.* into v_r from alerta.regra r where r.codigo = v_o.regra;

  -- "Ligada" = a fonte declarada no catálogo está ativa, ou o indicador já recebeu leitura de alguma fonte ligada.
  select count(*) > 0,
         coalesce(bool_or(coalesce(f.ativa or f.tipo <> 'externa', false) or exists (
           select 1 from medida.valor_atual v join ingestao.fonte fv on fv.codigo = v.fonte
           where v.indicador = s.indicador and (fv.ativa or fv.tipo <> 'externa'))), false)
    into v_tem_mapa, v_alguma_ligada
  from alerta.regra_segundo_sinal s
  join medida.indicador i on i.codigo = s.indicador
  left join ingestao.fonte f on f.codigo = i.fonte
  where s.regra = v_o.regra;
  if not v_tem_mapa then
    update alerta.ocorrencia o set segundo_sinal_estado = 'nao_mapeado' where o.id = v_o.id;
    return false;
  end if;

  -- O sinal tem de vir de fonte diferente da que abriu a ocorrência, dentro da janela.
  select v.indicador, v.fonte, v.gerado_em into v_sinal
  from alerta.regra_segundo_sinal s
  join medida.valor_atual v on v.indicador = s.indicador
  join ingestao.fonte f on f.codigo = v.fonte
  where s.regra = v_o.regra and v.fonte <> v_o.fonte and v.valor is not null
    and (f.ativa or f.tipo <> 'externa')
    and alerta.compara(v.valor, s.comparacao, s.limite)
    and v.gerado_em >= clock_timestamp() - make_interval(hours => s.janela_horas)
    and v.gerado_em >= v_o.aberta_em - make_interval(hours => s.janela_horas)
  order by v.gerado_em desc limit 1;

  if v_sinal.indicador is null then
    update alerta.ocorrencia o set segundo_sinal_estado = case when v_alguma_ligada then 'nao_encontrado' else 'aguardando_implantacao' end
    where o.id = v_o.id;
    return false;
  end if;
  update alerta.ocorrencia o set
    segundo_sinal_em = v_sinal.gerado_em, segundo_sinal_fonte = v_sinal.fonte, segundo_sinal_codigo = v_sinal.indicador,
    segundo_sinal_estado = 'confirmado',
    gravidade = case o.gravidade when 'painel' then 'resumo' else 'critico' end
  where o.id = v_o.id;
  return true;
end;
$$;
comment on function alerta.buscar_segundo_sinal(bigint) is
  'Procura, em outra fonte e dentro da janela, o indicador que confirma a ocorrência. Achou: grava o sinal e sobe a gravidade um nível. Fonte do segundo sinal não ligada: marca aguardando_implantacao.';
