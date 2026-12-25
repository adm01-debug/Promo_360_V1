# Incidentes

Toda consulta daqui só lê. Quem conserta a própria fila é o sistema dono (Q68): o painel não reprocessa pelos outros.
As consultas foram executadas no banco descartável em 25/12/2026.

## 1. Fonte muda ou com erro

- **Perceber:** números com a marca "desatualizado"; painel Sistemas.
- **Diagnóstico:**
  ```sql
  select fonte, estado, falhas_seguidas, ultima_coleta_ok, ultimo_sinal_de_vida from ingestao.saude_fonte
  where estado in ('muda', 'com_erro') order by fonte;
  select fonte, disparada_em, status_http, resultado, left(erro, 200) as erro from ingestao.execucao_coleta
  where resultado <> 'ok' order by id desc limit 20;
  ```
- **Ler o resultado:** `erro_http` 401 ou 403 = chave recusada (roteiro 8). `contrato_invalido` = a fonte mudou o formato. `tempo_esgotado` ou `sem_resposta` = sistema dono fora do ar.
- **Quem decide:** o chat do sistema dono, avisado no mural.
- **Voltar:** a coleta seguinte volta sozinha. O último número bom fica na tela com a hora dele.

## 2. Coleta parada em todas as fontes

- **Perceber:** tudo desatualizado ao mesmo tempo.
- **Diagnóstico:**
  ```sql
  select jobname, schedule, active from cron.job order by jobname;
  select j.jobname, d.status, d.start_time, left(d.return_message, 200) as mensagem from cron.job_run_details d
  join cron.job j using (jobid) where d.status <> 'succeeded' order by d.start_time desc limit 20;
  select count(*) as pedidos_na_fila from net.http_request_queue;
  ```
- **Ler o resultado:** rotina com `active = false` foi desligada por alguém. Fila crescendo = o disparador de pedidos parou. Lista de rotinas que não responde = projeto pausado (roteiro 7).
- **Quem decide:** o dono, se for preciso religar rotina em produção.
- **Voltar:** migration que religa a rotina. O que se perdeu no intervalo não é recuperado pelo painel; a leitura seguinte traz o retrato atual.

## 3. Aviso não entregue

- **Perceber:** "Precisa da sua atenção" diz que há aviso crítico sem entrega.
- **Diagnóstico:**
  ```sql
  select estado, canal, count(*) as avisos, min(criada_em) as mais_antigo from alerta.entrega group by estado, canal order by estado;
  select id, papel, canal, tentativas, left(erro, 200) as erro from alerta.entrega where estado = 'falhou' order by id desc limit 20;
  ```
- **Ler o resultado:** `aguardando_porta` = envio ainda não ligado. `sem_destinatario` = ninguém cadastrado: Administração, Quem recebe. `expirado` = passou da validade e não será mandado atrasado. `falhou` = a porta do Zapp recusou.
- **Quem decide:** o dono escolhe quem recebe; o chat do Zapp cuida da porta.
- **Voltar:** o alerta continua aberto no painel mesmo sem mensagem. Não reenviar à mão.

## 4. O resumo da manhã não saiu

- **Diagnóstico:**
  ```sql
  select dia, registrado_em, resultado, entregas from alerta.resumo_enviado order by dia desc limit 7;
  ```
- **Ler o resultado:** `nao_enviado_feriado` é o esperado em feriado. `sem_destinatario` = falta o vínculo do dono no Departamento Pessoal. Dia útil sem linha = a rotina não rodou (roteiro 2).
- **Quem decide:** ninguém, se for feriado; senão, quem opera.
- **Voltar:** o resumo do dia perdido não é mandado depois; os números estão no painel.

## 5. Banco perto do limite de 500 MB

- **Diagnóstico:**
  ```sql
  select pg_size_pretty(pg_database_size(current_database())) as tamanho;
  select n.nspname || '.' || c.relname as tabela, pg_size_pretty(pg_total_relation_size(c.oid)) as tamanho
  from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind = 'r' order by pg_total_relation_size(c.oid) desc limit 10;
  ```
- **Quem decide:** o dono. A ordem de 25/12/2026 é guardar tudo: a saída é subir o plano, não apagar.
- **Voltar:** passando do limite, o projeto fica só para leitura até subir o plano. Avisar com 400 MB.

## 6. Teto de chamadas

- **Diagnóstico:**
  ```sql
  select dia, chamadas_edge_no_mes, projecao_mes, pct_do_teto, acima_do_limite from ingestao.uso_diario order by dia desc limit 7;
  ```
- **Ler o resultado:** salto repentino costuma ser um sistema mandando o mesmo evento em repetição.
- **Quem decide:** o chat do sistema que está repetindo; o dono, se for caso de subir o plano.
- **Voltar:** cessada a repetição, a projeção cai no dia seguinte.

## 7. Projeto pausado

- **Perceber:** a tela abre e nenhum login funciona; o painel do Supabase mostra "Paused".
- **Diagnóstico:** o plano gratuito pausa o projeto depois de uma semana sem uso. Não há consulta possível com ele pausado.
- **Quem decide:** quem opera pode religar no painel do Supabase; nada é perdido.
- **Voltar:** depois de religar, conferir as rotinas com a primeira consulta do roteiro 2.

## 8. Chave de leitura exposta ou recusada

- **Diagnóstico:**
  ```sql
  select codigo, credencial_recusada_em from ingestao.fonte where credencial_recusada_em is not null;
  ```
- **Quem decide:** o sistema dono revoga e emite outra; o dono ou o desenvolvedor grava no Vault.
- **Voltar:** passo a passo em [`chaves-das-fontes.md`](chaves-das-fontes.md), "Em caso de exposição". Nunca colar a chave em conversa, PR ou mural.

## 9. Alguém perdeu o autenticador

- **Perceber:** pedido feito na tela de entrada, em "Perdi o autenticador".
- **Diagnóstico:**
  ```sql
  select id, pedido_em, estado from acesso.pedido_recuperacao where estado = 'aberto' order by pedido_em;
  ```
- **Quem decide:** o dono, depois de confirmar que é a própria pessoa por outro meio que não a mensagem recebida.
- **Voltar:** [`../plano/TROCA-DE-AUTENTICADOR.md`](../plano/TROCA-DE-AUTENTICADOR.md).

## 10. Chave jurídica ligada por engano

- **Diagnóstico:**
  ```sql
  select codigo, ligada, ligada_em, parecer_data from config.chave order by ligada desc, codigo;
  ```
- **Quem decide:** o dono, na hora: Administração, Chaves jurídicas, Desligar.
- **Voltar:** os blocos somem na leitura seguinte. Ver quem abriu ficha no período em Administração, Histórico, e avisar o advogado se alguém abriu.
