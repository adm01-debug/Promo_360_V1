# Manual de operação

Para quem opera o painel sem ter participado da construção. Quando algo falha: [`INCIDENTES.md`](INCIDENTES.md).

## Onde está cada coisa

| Parte | Onde |
|---|---|
| Tela | `https://promo-360.adm01.workers.dev` (Cloudflare). Publicar: [`PUBLICACAO.md`](PUBLICACAO.md) |
| Banco | projeto Supabase `kpekxndkmnrpectktpbz`. Só o esquema `api` é exposto |
| Histórico do que entrou em produção | [`../plano/APLICACAO-EM-PRODUCAO.md`](../plano/APLICACAO-EM-PRODUCAO.md) |
| Quem vê o quê | [`../banco/MATRIZ-DE-ACESSO.md`](../banco/MATRIZ-DE-ACESSO.md), gerada do teste |

## Esquemas do banco

| Esquema | Guarda |
|---|---|
| `nucleo` | pessoas, setores, cargos, unidades, empresas, escalas e feriados, espelhados do dono |
| `acesso` | quem entra, o que cada um vê e o registro de cada abertura |
| `config` | parâmetros, metas, destinatários, chaves jurídicas e o histórico de mudanças |
| `ingestao` | fontes, coletas, eventos recebidos e recusas |
| `medida` | catálogo de indicadores, valores, série diária e semáforo |
| `alerta` | regras, ocorrências, fila de avisos e resumo |
| `api` | o que a tela chama. Nada além disso é acessível de fora |

## Rotinas (`cron.job`)

| Rotina | Faz |
|---|---|
| `recalculo-medidas` | leva os itens aceitos para os números do painel |
| `avaliar-alertas` | compara os números com as regras |
| `enviar-avisos` | entrega a fila de avisos |
| `vigia-avisos` | percebe aviso crítico que não chegou |
| `processar-avisos-recebidos` | trata os eventos que os outros sistemas mandam |
| `saude-fontes` | marca fonte muda ou com erro |
| `semaforo-envelhecer` | passa de amarelo para vermelho depois do prazo |
| `lista-presenca` | monta a lista de presença do dia |
| `resumo-8h` | prepara o resumo da manhã |
| `limpeza-ingestao` | consolida o uso do dia. Desde 25/12/2026 os prazos são de 100 anos: nada de negócio é apagado |

A coleta de cada fonte vira uma rotina própria quando a fonte é ligada.

## Funções de borda

| Função | Faz | Segredos (só os nomes) |
|---|---|---|
| `receber-aviso` | recebe evento assinado de outro sistema | `PROMO_EVENTOS_WEBHOOK_SECRETS` |
| `enviar-aviso` | manda o aviso pela porta do Zapp | `ENVIAR_AVISO_CHAVE`, `ZAPP_ALERTAS_URL`, `ZAPP_ALERTAS_SEGREDO` |
| `resumo-diario` | escreve o resumo da manhã | `RESUMO_DIARIO_CHAVE` |

No Vault do banco: `promo360_leitura_<fonte>` ([`chaves-das-fontes.md`](chaves-das-fontes.md)) e `promo360_edge_enviar_aviso`.

## Mudar o banco

1. Três arquivos na mesma PR: migration, `.verify.sql` e reversão (`supabase/migrations/_modelo.md`), mais o teste.
2. `npm run db:registrar` e `npm run verificar` até ficar tudo ok.
3. O dono libera a aplicação em produção. Nunca `db push`, `db reset` nem SQL de mudança direto, "nem em emergência".
4. Depois de aplicar: rodar o `.verify.sql`, preencher `REGISTRO.json` e `APLICACAO-EM-PRODUCAO.md`.
5. Tela que depende da migration só é publicada depois dela.

## Incluir

- **Fonte:** o sistema dono publica a porta (`docs/contratos/indicadores-360/`), a chave vai para o Vault, e a migration de ligação preenche `url_porta`, `ligada_em` e `ativa`.
- **Indicador ou alerta:** nasce na ficha do painel (`docs/paineis/fichas/`); `npm run catalogo:gerar` e a migration de carga.
- **Meta, limite, destinatário, parâmetro:** pela Administração, na tela, com motivo. Não por migration.

## Cópia de segurança

Desenho em [`COPIA-DE-SEGURANCA.md`](COPIA-DE-SEGURANCA.md). **Ainda não existe cópia automática deste banco.** O plano gratuito não oferece uma.
