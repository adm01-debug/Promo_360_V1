# Promo 360

Painel de gestão da diretoria da Promo Brindes. Sistema separado, que **só lê** indicadores dos sistemas donos e não grava em nenhum deles.

**Estado (23/12/2026):** desenho aprovado pelo dono e **base do sistema criada**: entrada por e-mail e senha com confirmação em duas etapas, casca com os 13 painéis desenhados a partir das fichas e área de administração. Nenhum indicador ligado ainda: todo número aparece como "sem dado". Banco oficial criado e vazio (nenhuma tabela); hospedagem decidida (Cloudflare), tela ainda não publicada.

## Onde está cada coisa

| Caminho | Conteúdo |
|---|---|
| `AGENTS.md` | Instruções para agentes: banco oficial, comandos, regras do sistema e pendências abertas |
| `src/` | A tela (Vite + React + TypeScript). `src/design/` tema e componentes base; `src/dados/` cliente do banco e fonte das fichas; `src/auth/` entrada e quem vê o quê; `src/casca/` navegação; `src/paineis/` os 13 painéis; `src/administracao/`. Mapa completo: `docs/plano/ESTRUTURA.md` |
| `scripts/` | Verificação antes da PR (`npm run verificar`), gerador do catálogo de códigos, banco descartável |
| `docs/paineis/catalogo/` | Catálogo gerado das fichas: código estável de cada indicador, número de entrada e alerta |
| `docs/decisoes/` | Registro de decisões de arquitetura e do que cada portão do dono liberou |
| `docs/plano/PROGRESSO.md` | Quadro de progresso: uma linha por etapa do plano |
| `supabase/` | Configuração do projeto, migrations (vazia), testes de banco (`tests/`) e cargas geradas (`carga/`) |
| `docs/MELHORIAS-E-DECISOES.md` | Decisões do dono (Q1 a Q69), melhorias por painel, pontos legais, análise do ecossistema |
| `docs/paineis/fichas/NN.json` | Versão corrigida e vigente de cada um dos 13 painéis |
| `docs/paineis/NN-*.md` | Pesquisa original de cada painel. O corpo traz limites antigos; vale a ficha |
| `docs/paineis/complementos/` | Pesquisas de aprofundamento: risco de furto, ausência do setor, previsões, cruzamento |
| `docs/analise-ecossistema/` | Leitura do manual do ecossistema em cinco frentes |
| `docs/pagina-aprovacao/` | Fonte da página única de aprovação (`build.py`, `modelo.html`) |
| `docs/plano/PLANO.md` | **Plano de construção em 250 etapas**, com checklist de conclusão, escrito para agentes executarem. Comece por aqui |
| `docs/plano/ESPINHA.md` | Arquitetura e nomes fixos que o plano usa (também está no início do `PLANO.md`) |
| `docs/CUSTO-MENSAL.md` | Levantamento de custo de 23/12/2026 |

## Regras que valem aqui

- Regras gerais dos agentes: `~/REGRAS-DOS-AGENTES.md`.
- O painel não é dono de dado nenhum. Cada indicador vem do sistema dono.
- Lê só os sistemas novos. Não lê o banco antigo da VPS, o Bling, o Whaticket nem o Bitrix.
- Sem carga do passado: o histórico começa na data em que cada sistema é ligado.
- Nenhuma informação sai do sistema: sem exportar, baixar ou imprimir.
- Decisão de hospedagem do dono (23/12/2026): banco Supabase no plano gratuito, código no GitHub (privado) e tela na Cloudflare, sem custo (Q69 e Q71; `docs/decisoes/0007-hospedagem.md`). Ainda não publicada.

## Como rodar

```
cp .env.example .env.local
npm install
npm run dev
```

Antes de abrir PR: `npm run verificar` (o comando único; a saída vai colada na PR). Ambiente local e banco descartável: `docs/plano/AMBIENTE.md`.
