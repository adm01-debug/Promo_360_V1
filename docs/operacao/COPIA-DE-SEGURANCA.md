# Cópia de segurança externa do banco

O plano gratuito do Supabase **não tem cópia de segurança do provedor** (Q69). O banco do Promo 360 entra na rotina de cópia da casa, que já copia os outros bancos do Supabase para a pasta de rede.

**Estado em 23/12/2026: aguardando implantação.** O banco oficial está vazio (nenhuma tabela) e a rotina ainda não recebeu a credencial. Enquanto a rotina não confirmar a primeira cópia, o painel Sistemas mostra o item "última cópia de segurança" como "aguardando implantação".

## O que copiar

| Item | Conteúdo |
|---|---|
| Esquemas | `nucleo`, `acesso`, `config`, `ingestao`, `medida`, `alerta`, `previsao`, `cruzamento`, `api` (estrutura e dados) |
| Papéis | os papéis e as permissões concedidas (GRANT) usados por esses esquemas |
| Agendamentos | as rotinas do `pg_cron` (tabela `cron.job`): nome, horário e comando |

Fica de fora: o esquema `vault` (segredos não vão para arquivo de cópia; depois de uma restauração eles são recriados pelo dono) e os esquemas internos do Supabase (`auth`, `storage`, `realtime`), que a rotina da casa trata do jeito dela para todos os projetos.

## Como

| Ponto | Regra |
|---|---|
| Ferramenta | `pg_dump`, rodado pela rotina da casa; **não há script de cópia neste repositório** |
| Usuário | papel **somente-leitura**, criado para a cópia depois da troca de credenciais (etapa 007). A cópia nunca roda com `service_role` nem com a senha do banco em script do repositório |
| Frequência | diária |
| Destino | a pasta de rede da rotina de cópia do Supabase da casa, junto das cópias dos outros sistemas |
| Responsável | pela rotina: `claude/coordenador` (quem mantém a rotina da casa); pela credencial: o dono |
| Conferência | a rotina informa data e tamanho da última cópia; o painel Sistemas mostra "última cópia" e "último teste de restauração" (Q28) |

## Pedido no mural

Linha para `claude/coordenador`, registrada por ele:

```
AAAA-MM-DD HH:MM | <agente/chat> | Promo_360_V1 | PEDIDO a claude/coordenador (etapa 008): incluir o projeto kpekxndkmnrpectktpbz na rotina de cópia do Supabase; cópia diária por pg_dump com usuário somente-leitura; para quê: plano gratuito sem cópia do provedor. Responder ACEITO ou IMPEDIDO e, na primeira cópia, a data e o tamanho
```

## Riscos do plano gratuito

- **Pausa por falta de uso:** o projeto gratuito é pausado depois de cerca de uma semana sem atividade (`docs/CUSTO-MENSAL.md`). Banco pausado não é copiado. As rotinas de coleta mantêm o banco em uso; o painel Sistemas vigia a última atividade.
- **Sem cópia do provedor:** até a primeira cópia externa confirmada, uma perda do banco não tem volta. Por isso a etapa 008 vem antes de qualquer dado real.
- **Teto de 500 MB:** a cópia cresce junto; a rotina `monitor-tamanho` acompanha.

## Teste de restauração

Cópia que nunca foi restaurada não é cópia. O teste está marcado na **etapa 243** (F11, "Testar a restauração da cópia de segurança externa"): restaurar a cópia mais recente em Postgres descartável, conferir a contagem por esquema e registrar a data, que alimenta o indicador "último teste de restauração" do painel Sistemas (Q28).
