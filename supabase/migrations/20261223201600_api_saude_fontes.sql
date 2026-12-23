-- Etapa 084 · lote F3-3 · o que a tela lê sobre a saúde das fontes: estado, sinal de vida, último
-- movimento, hora e idade do dado, desvio de relógio e última coleta. Só `api` é exposto; a view roda
-- com a permissão de quem consulta (security_invoker): sem o painel 13 (Sistemas) e sem as duas
-- etapas, devolve 0 linhas.
-- Verificação: 20261223201600_api_saude_fontes.verify.sql · Reversão: supabase/rollback/20261223201600_api_saude_fontes.down.sql

create view api.saude_fontes with (security_invoker = true) as
  select s.fonte, s.nome, s.estagio, s.critica, s.estado,
         s.ultimo_sinal_de_vida, s.ultimo_movimento, s.ultima_coleta_ok, s.ultimo_dado_em,
         s.falhas_seguidas, s.idade_dado_s, s.idade_mediana_dia_s, s.idade_pior_dia_s, s.desvio_relogio_s,
         s.rotina_parada, s.atualizado_em
  from ingestao.saude_fonte s;
comment on view api.saude_fontes is
  'Saúde de cada fonte para a tela: estado (aguardando_implantacao, viva_com_movimento, viva_sem_movimento, muda, com_erro), sinal de vida, movimento e idade do dado. Só para quem vê o painel 13.';

revoke all on api.saude_fontes from public, anon;
grant select on api.saude_fontes to authenticated;
grant select on api.saude_fontes to service_role;
