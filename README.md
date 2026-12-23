# Promo 360

Painel de gestão da diretoria da Promo Brindes. Sistema separado, que **só lê** indicadores dos sistemas donos e não grava em nenhum deles.

**Estado (23/12/2026):** desenho aprovado pelo dono. Nenhum código, banco ou hospedagem criado ainda.

## Onde está cada coisa

| Caminho | Conteúdo |
|---|---|
| `docs/MELHORIAS-E-DECISOES.md` | Decisões do dono (Q1 a Q68), melhorias por painel, pontos legais, análise do ecossistema |
| `docs/paineis/fichas/NN.json` | Versão corrigida e vigente de cada um dos 13 painéis |
| `docs/paineis/NN-*.md` | Pesquisa original de cada painel. O corpo traz limites antigos; vale a ficha |
| `docs/paineis/complementos/` | Pesquisas de aprofundamento: risco de furto, ausência do setor, previsões, cruzamento |
| `docs/analise-ecossistema/` | Leitura do manual do ecossistema em cinco frentes |
| `docs/pagina-aprovacao/` | Fonte da página única de aprovação (`build.py`, `modelo.html`) |
| `docs/CUSTO-MENSAL.md` | Levantamento de custo de 23/12/2026 |

## Regras que valem aqui

- Regras gerais dos agentes: `~/REGRAS-DOS-AGENTES.md`.
- O painel não é dono de dado nenhum. Cada indicador vem do sistema dono.
- Lê só os sistemas novos. Não lê o banco antigo da VPS, o Bling, o Whaticket nem o Bitrix.
- Sem carga do passado: o histórico começa na data em que cada sistema é ligado.
- Nenhuma informação sai do sistema: sem exportar, baixar ou imprimir.
- Decisão de hospedagem do dono (23/12/2026): banco Supabase no plano gratuito e GitHub.
