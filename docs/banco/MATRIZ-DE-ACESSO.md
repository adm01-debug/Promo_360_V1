# Matriz de acesso do banco

> Gerado por `npm run db:matriz` a partir de `supabase/tests/rls/matriz.sql`. Não edite à mão:
> mude a matriz, rode o teste (`npm run db:testar`) e gere de novo.

Cada linha é uma sonda que o teste de banco executa como cada personagem; o que está escrito aqui é o
que o teste exige. Objeto novo sem linha na matriz reprova o teste.

**Vocabulário:** `negado` = o banco recusa (erro de permissão) · `vazio` = responde sem nenhuma linha ·
`responde` = devolve linha ou executa · `sim` / `não` = resposta de uma função de permissão.

**Tipo da sonda:** `linhas` conta linhas · `bool` lê verdadeiro ou falso · `exec` tem de executar sem erro ·
`autoriza` mede só a porta (chama com argumentos vazios; a escrita em si é provada nos testes de cada etapa).

## Personagens

| Coluna | Quem é |
|---|---|
| Sem sessão | quem não entrou |
| Só a senha | entrou com a senha e ainda não passou pela segunda etapa |
| Leitor sem painel | conta ativa, nenhum painel liberado |
| Leitor com painel | conta ativa com o painel 7 (Gravação) liberado |
| Coordenador Comercial | painéis 2 e 3 e o dado sensível "margem" |
| Dono | perfil master |
| Desenvolvedor | perfil dev |
| Conta desativada | tinha o painel 7; a conta foi desativada |

Todos são fictícios e existem só no banco descartável de teste.

## nucleo

Referências da empresa (pessoas, setores, postos, escalas, feriados) e a régua de dias e horas úteis.

| Objeto | Sonda | Sem sessão | Só a senha | Leitor sem painel | Leitor com painel | Coordenador Comercial | Dono | Desenvolvedor | Conta desativada |
|---|---|---|---|---|---|---|---|---|---|
| `nucleo.cargo` | `select 1 from nucleo.cargo` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.cobertura_ref` | `select 1 from nucleo.cobertura_ref` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.empresa_emissora` | `select 1 from nucleo.empresa_emissora` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.escala_ref` | `select 1 from nucleo.escala_ref` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.feriado_ref` | `select 1 from nucleo.feriado_ref` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.pessoa_ref` | `select 1 from nucleo.pessoa_ref` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.posto_ref` | `select 1 from nucleo.posto_ref` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.setor` | `select 1 from nucleo.setor` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.termo_ciencia_ref` | `select 1 from nucleo.termo_ciencia_ref` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `nucleo.unidade` | `select 1 from nucleo.unidade` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `nucleo.campos_do_cadastro(text)` | `select nucleo.campos_do_cadastro('pessoas')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `nucleo.guardar_cadastros(text,bigint,jsonb,timestamp with time zone)` | `select nucleo.guardar_cadastros('dp', 1, '{}', now())` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `nucleo.id_da_chave(text,text)` | `select nucleo.id_da_chave('setor', 'x')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `nucleo.dias_uteis_entre(date,date,uuid)` | `select nucleo.dias_uteis_entre(date '2027-01-04', date '2027-01-08', null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.eh_dia_util(date,uuid)` | `select nucleo.eh_dia_util(date '2027-01-04', null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.eh_feriado(date,uuid)` | `select nucleo.eh_feriado(date '2027-01-04', null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.escala_vigente(uuid,date)` | `select * from nucleo.escala_vigente(null, date '2027-01-04')` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.expediente_padrao()` | `select * from nucleo.expediente_padrao()` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.feriados_carregados()` | `select nucleo.feriados_carregados()` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.horas_de_escala_entre(uuid,timestamp with time zone,timestamp with time zone)` | `select nucleo.horas_de_escala_entre(null, now(), now())` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.horas_uteis_entre(timestamp with time zone,timestamp with time zone,uuid)` | `select nucleo.horas_uteis_entre(now(), now(), null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.horas_uteis_do_setor(timestamp with time zone,timestamp with time zone,uuid)` | `select * from nucleo.horas_uteis_do_setor(now(), now(), null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.prazo_em_horas_uteis(timestamp with time zone,numeric,uuid)` | `select nucleo.prazo_em_horas_uteis(now(), 1, null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `nucleo.somar_dias_uteis(date,integer,uuid)` | `select nucleo.somar_dias_uteis(date '2027-01-04', 1, null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |

## acesso

Quem entra, com qual perfil, e o que o dono liberou.

| Objeto | Sonda | Sem sessão | Só a senha | Leitor sem painel | Leitor com painel | Coordenador Comercial | Dono | Desenvolvedor | Conta desativada |
|---|---|---|---|---|---|---|---|---|---|
| `acesso.perfil` | `select 1 from acesso.perfil` (linhas) | negado | vazio | responde | responde | responde | responde | responde | responde |
| `acesso.usuario` | `select 1 from acesso.usuario` (linhas) | negado | vazio | responde | responde | responde | responde | responde | responde |
| `acesso.usuario` | `select 1 from acesso.usuario where id <> (select auth.uid())` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `acesso.permissao_painel` | `select 1 from acesso.permissao_painel` (linhas) | negado | vazio | vazio | responde | responde | responde | responde | responde |
| `acesso.permissao_painel` | `select 1 from acesso.permissao_painel where usuario_id <> (select auth.uid())` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `acesso.permissao_dado_sensivel` | `select 1 from acesso.permissao_dado_sensivel` (linhas) | negado | vazio | vazio | vazio | responde | responde | responde | vazio |
| `acesso.registro_acesso` | `select 1 from acesso.registro_acesso` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `acesso.pedido_recuperacao` | `select 1 from acesso.pedido_recuperacao` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `acesso.definir_dev(uuid)` | `select acesso.definir_dev(null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `acesso.definir_master_inicial(uuid)` | `select acesso.definir_master_inicial(null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `acesso.desativar_usuario(text,text)` | `select acesso.desativar_usuario(null, null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `acesso.vincular_usuario(uuid,text)` | `select acesso.vincular_usuario(null, null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `acesso.exige_aal2()` | `select acesso.exige_aal2()` (bool) | negado | não | sim | sim | sim | sim | sim | sim |
| `acesso.usuario_ativo()` | `select acesso.usuario_ativo()` (bool) | negado | não | sim | sim | sim | sim | sim | não |
| `acesso.eh_master()` | `select acesso.eh_master()` (bool) | negado | não | não | não | não | sim | não | não |
| `acesso.eh_dev()` | `select acesso.eh_dev()` (bool) | negado | não | não | não | não | não | sim | não |
| `acesso.pode_ver_painel(integer)` | `select acesso.pode_ver_painel(7)` (bool) | negado | não | não | sim | não | sim | não | não |
| `acesso.pode_ver_painel(integer)` | `select acesso.pode_ver_painel(2)` (bool) | negado | não | não | não | sim | sim | não | não |
| `acesso.pode_ver_painel(integer)` | `select acesso.pode_ver_painel(3)` (bool) | negado | não | não | não | sim | sim | não | não |
| `acesso.pode_ver_painel(integer)` | `select acesso.pode_ver_painel(13)` (bool) | negado | não | não | não | não | sim | sim | não |
| `acesso.pode_ver_dado_sensivel(text)` | `select acesso.pode_ver_dado_sensivel('margem')` (bool) | negado | não | não | não | sim | sim | não | não |
| `acesso.pode_ver_dado_sensivel(text)` | `select acesso.pode_ver_dado_sensivel('salario')` (bool) | negado | não | não | não | não | sim | não | não |
| `acesso.termo_assinado(text,uuid)` | `select acesso.termo_assinado('linha_do_dia_individual', (select id from nucleo.pessoa_ref limit 1))` (bool) | negado | não | não | não | não | não | não | não |
| `acesso.ve_pessoa(uuid)` | `select acesso.ve_pessoa((select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem'))` (bool) | negado | não | não | não | não | sim | não | não |
| `acesso.registrar_leitura_sensivel(integer,uuid)` | `select acesso.registrar_leitura_sensivel(7, null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |

## config

Valores ajustáveis, metas, limites, chaves jurídicas e o histórico de alterações.

| Objeto | Sonda | Sem sessão | Só a senha | Leitor sem painel | Leitor com painel | Coordenador Comercial | Dono | Desenvolvedor | Conta desativada |
|---|---|---|---|---|---|---|---|---|---|
| `config.parametro` | `select 1 from config.parametro` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `config.parametro` | `select 1 from config.parametro where not visivel_na_tela` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.meta` | `select 1 from config.meta` (linhas) | negado | vazio | vazio | vazio | vazio | responde | vazio | vazio |
| `config.limite_alerta` | `select 1 from config.limite_alerta` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.destinatario_aviso` | `select 1 from config.destinatario_aviso` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.papel_setor` | `select 1 from config.papel_setor` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.chave` | `select 1 from config.chave` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.regra_posto` | `select 1 from config.regra_posto` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.excecao_pessoa` | `select 1 from config.excecao_pessoa` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.historico_alteracao` | `select 1 from config.historico_alteracao` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.politica_retencao` | `select 1 from config.politica_retencao` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.ficha_painel` | `select 1 from config.ficha_painel` (linhas) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.okr_meta` | `select 1 from config.okr_meta` (linhas) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.amarelo_venceu(timestamp with time zone,timestamp with time zone)` | `select config.amarelo_venceu(now(), now())` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.valor_numerico(text)` | `select config.valor_numerico('banco.teto_mb')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.exigir_motivo(text)` | `select config.exigir_motivo('x')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.ultima_alteracao(text,text)` | `select * from config.ultima_alteracao('x', 'x')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.fim_do_periodo(text)` | `select config.fim_do_periodo('2027')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.limite_de_pagina(integer)` | `select config.limite_de_pagina(10)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `config.calcular_cor(boolean,numeric,numeric,text,numeric,boolean,boolean)` | `select config.calcular_cor(true, 1, 1, 'maior_melhor', 10, false, false)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `config.chave_ligada(text)` | `select config.chave_ligada('pessoa_onde_esteve')` (bool) | negado | não | não | não | não | não | não | não |
| `config.regra_posto_vigente(uuid,date)` | `select 1 from config.regra_posto_vigente((select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com'), current_date)` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `config.uso_do_banco()` | `select 1 from config.uso_do_banco()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |

## api

A única superfície que a tela enxerga.

| Objeto | Sonda | Sem sessão | Só a senha | Leitor sem painel | Leitor com painel | Coordenador Comercial | Dono | Desenvolvedor | Conta desativada |
|---|---|---|---|---|---|---|---|---|---|
| `api.parametros` | `select 1 from api.parametros` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `api.saude_fontes` | `select 1 from api.saude_fontes` (linhas) | negado | vazio | vazio | vazio | vazio | responde | responde | vazio |
| `api.minhas_permissoes()` | `select 1 from api.minhas_permissoes()` (linhas) | negado | vazio | responde | responde | responde | responde | responde | responde |
| `api.minhas_permissoes()` | `select pode_administrar from api.minhas_permissoes()` (bool) | negado | vazio | não | não | não | sim | sim | não |
| `api.registrar_acesso(text,integer,uuid)` | `select api.registrar_acesso('painel_aberto', 7, null)` (exec) | negado | negado | responde | responde | responde | responde | responde | responde |
| `api.registrar_acesso(text,integer,uuid)` | `select api.registrar_acesso('negado', 7, null)` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `api.pedir_troca_autenticador()` | `select api.pedir_troca_autenticador()` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `api.painel(integer)` | `select api.painel(7)` (exec) | negado | negado | negado | responde | negado | responde | negado | negado |
| `api.painel(integer)` | `select api.painel(3)` (exec) | negado | negado | negado | negado | responde | responde | negado | negado |
| `api.painel(integer)` | `select api.painel(13)` (exec) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.okr_metas(integer)` | `select 1 from api.okr_metas(2)` (linhas) | negado | negado | negado | negado | responde | responde | negado | negado |
| `api.admin_definir_parametro(text,jsonb,text)` | `select api.admin_definir_parametro(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_definir_limite(text,text,numeric,text,text)` | `select api.admin_definir_limite(null, null, null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_definir_destinatario(jsonb,text)` | `select api.admin_definir_destinatario(null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_definir_regra_posto(jsonb,text)` | `select api.admin_definir_regra_posto(null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_definir_excecao_pessoa(jsonb,text)` | `select api.admin_definir_excecao_pessoa(null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_registrar_troca_autenticador(uuid,text)` | `select api.admin_registrar_troca_autenticador(null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_definir_meta(text,text,text,jsonb,numeric,text)` | `select api.admin_definir_meta(null, null, null, null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_ligar_chave(text,text,date,text,text,date,text)` | `select api.admin_ligar_chave(null, null, null, null, null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_desligar_chave(text,text)` | `select api.admin_desligar_chave(null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_liberar_painel(uuid,integer,text)` | `select api.admin_liberar_painel(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_revogar_painel(uuid,integer,text)` | `select api.admin_revogar_painel(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_liberar_dado_sensivel(uuid,text,text)` | `select api.admin_liberar_dado_sensivel(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_revogar_dado_sensivel(uuid,text,text)` | `select api.admin_revogar_dado_sensivel(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_marcar_coordenador_comercial(uuid,boolean,text)` | `select api.admin_marcar_coordenador_comercial(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.admin_usuarios(integer,integer)` | `select 1 from api.admin_usuarios()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_historico(integer,integer,text)` | `select 1 from api.admin_historico()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_historico(integer,integer,text)` | `select 1 from api.admin_historico(100, 0, 'config.meta')` (linhas) | negado | negado | negado | negado | negado | responde | vazio | negado |
| `api.admin_registro_acesso(integer,integer,uuid)` | `select 1 from api.admin_registro_acesso()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.admin_pedidos_recuperacao(integer,integer)` | `select 1 from api.admin_pedidos_recuperacao()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_parametros()` | `select 1 from api.administracao_parametros()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_metas(integer,text)` | `select 1 from api.administracao_metas(7, '2099')` (linhas) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.administracao_definir_meta_okr(integer,text,numeric,text,text,text)` | `select api.administracao_definir_meta_okr(null, null, null, null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.administracao_alertas(integer)` | `select 1 from api.administracao_alertas(7)` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_destinatarios()` | `select 1 from api.administracao_destinatarios()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_grupos_de_aviso()` | `select 1 from api.administracao_grupos_de_aviso()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_regras_posto()` | `select 1 from api.administracao_regras_posto()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_excecoes()` | `select 1 from api.administracao_excecoes()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_opcoes()` | `select 1 from api.administracao_opcoes()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_papeis()` | `select 1 from api.administracao_papeis()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_definir_papel(text,uuid,text)` | `select api.administracao_definir_papel(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_chaves()` | `select 1 from api.administracao_chaves()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_historico(integer,integer,text,uuid,date,date)` | `select 1 from api.administracao_historico()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.administracao_historico(integer,integer,text,uuid,date,date)` | `select 1 from api.administracao_historico(100, 0, 'config.meta')` (linhas) | negado | negado | negado | negado | negado | responde | vazio | negado |
| `api.administracao_acessos(integer,integer,uuid,date,date)` | `select 1 from api.administracao_acessos()` (linhas) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.indicadores(integer,jsonb,jsonb)` | `select 1 from api.indicadores(7)` (linhas) | negado | vazio | negado | responde | negado | responde | negado | negado |
| `api.entrada(integer,jsonb,jsonb)` | `select 1 from api.entrada(7)` (linhas) | negado | vazio | negado | responde | negado | responde | negado | negado |
| `api.opcoes_filtro(integer,text,jsonb)` | `select 1 from api.opcoes_filtro(7, 'departamento')` (linhas) | negado | vazio | negado | responde | negado | responde | negado | negado |
| `api.dimensoes(integer)` | `select 1 from api.dimensoes(7)` (linhas) | negado | vazio | negado | responde | negado | responde | negado | negado |
| `api.serie(integer,text,jsonb,integer)` | `select * from api.serie(7, 'P07.E.01')` (autoriza) | negado | negado | negado | responde | negado | responde | negado | negado |
| `api.dimensoes_do_numero(integer,text)` | `select * from api.dimensoes_do_numero(7, 'P07.E.01')` (autoriza) | negado | negado | negado | responde | negado | responde | negado | negado |
| `api.abertura(integer,text,text,jsonb,jsonb,integer)` | `select * from api.abertura(7, 'P07.E.01', 'departamento')` (autoriza) | negado | negado | negado | responde | negado | responde | negado | negado |
| `api.casos(integer,text,jsonb,jsonb,integer)` | `select * from api.casos(7, 'P07.E.01')` (autoriza) | negado | negado | negado | responde | negado | responde | negado | negado |
| `api.enderecos_das_fontes()` | `select * from api.enderecos_das_fontes()` (exec) | negado | responde | responde | responde | responde | responde | responde | responde |
| `api.canal_anonimo(integer)` | `select * from api.canal_anonimo(10)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.registrar_erro_da_tela(timestamp with time zone,text,text,text,text,integer)` | `select api.registrar_erro_da_tela(now(), '/painel/13', 'erro', 'Erro na tela', 'teste', 1)` (autoriza) | negado | negado | negado | negado | negado | responde | responde | negado |
| `api.comparar_pessoas(integer,text[],jsonb,jsonb)` | `select * from api.comparar_pessoas(7, array['dp-ficticio-master','dp-ficticio-dev'])` (autoriza) | negado | responde | negado | negado | negado | negado | negado | negado |
| `api.termos_pendentes(text,text[])` | `select * from api.termos_pendentes('linha_do_dia_individual', '{}')` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.linha_do_dia(text,date)` | `select * from api.linha_do_dia('dp-ficticio-master')` (autoriza) | negado | responde | negado | negado | negado | negado | negado | negado |
| `api.ficha_colaborador(text,jsonb)` | `select api.ficha_colaborador('dp-ficticio-leitor_sem')` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.previsoes(integer,text)` | `select 1 from api.previsoes(7)` (linhas) | negado | vazio | vazio | responde | vazio | responde | vazio | vazio |
| `api.previsao_confianca()` | `select 1 from api.previsao_confianca()` (linhas) | negado | vazio | vazio | responde | responde | responde | vazio | vazio |
| `api.linha_do_pedido(text)` | `select * from api.linha_do_pedido('ped-1')` (autoriza) | negado | responde | negado | negado | negado | responde | negado | negado |
| `api.alertas(integer)` | `select 1 from api.alertas(7)` (linhas) | negado | vazio | negado | responde | negado | responde | negado | negado |
| `api.atencao()` | `select 1 from api.atencao()` (linhas) | negado | vazio | negado | negado | negado | responde | negado | negado |
| `api.semaforo()` | `select 1 from api.semaforo() where painel = 7` (linhas) | negado | vazio | vazio | responde | vazio | responde | vazio | vazio |
| `api.situacao_do_motor()` | `select 1 from api.situacao_do_motor()` (linhas) | negado | vazio | responde | responde | responde | responde | responde | vazio |
| `api.marcar_atencao_vista(bigint)` | `select api.marcar_atencao_vista(0)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.decidir_silencio(text,text,text)` | `select api.decidir_silencio(null, null, null)` (autoriza) | negado | negado | negado | negado | negado | responde | negado | negado |
| `api.dados_do_resumo()` | `select api.dados_do_resumo()` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `api.proximo_lote_de_avisos(integer)` | `select api.proximo_lote_de_avisos(0)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `api.registrar_envio_de_aviso(bigint,text,text)` | `select api.registrar_envio_de_aviso(0, 'entregue')` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |
| `api.registrar_evento(uuid,text,text,text,timestamp with time zone,text,jsonb,text)` | `select api.registrar_evento(null, null, null, null, null)` (autoriza) | negado | negado | negado | negado | negado | negado | negado | negado |

Total: 145 sondas × 8 personagens.
