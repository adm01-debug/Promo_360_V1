# 0006 — Texto das fichas fora do pacote público da tela

- **Estado:** aguardando o dono
- **Data:** 2026-12-23
- **Quem decidiu:** — (portão do dono: aceitar o texto das fichas no pacote público ou servir só depois da entrada)
- **Etapas afetadas:** 010, 011, 012, as etapas de painel da F6 e da F7 (que publicam `api.painel(n)`) e a 246 (publicação)

## Contexto

Pendência 4 do `AGENTS.md`. Até a PR #2, a tela importava as 13 fichas direto de `docs/paineis/fichas/` e o texto inteiro (definição de cada indicador, regra e limite de cada alerta, inclusive os de risco de furto e de monitoramento de pessoas) ia nos arquivos do site. Arquivo de site é público: qualquer pessoa com o endereço baixa, mesmo sem entrar.

Conferência antes da mudança (23/12/2026): `npm run build && npx tsx scripts/conferir-pacote.ts` → `3 trechos de ficha em dist/` (as três frases de controle apareceram nos arquivos `dist/assets/01-*.js` e `13-*.js`).

## Opções

1. **Servir pelo banco, só a quem entrou com as duas etapas (recomendada).** A tela pede a ficha a `api.painel(n)`; a RLS decide quem lê. O pacote público leva só o nome e o endereço dos 13 painéis. Custo: até a porta existir (F6), o site publicado mostra o nome do painel e "aguardando implantação".
2. **Aceitar o texto no pacote público.** Nada muda no código e os painéis aparecem desenhados antes de haver banco. Risco: as regras de alerta (inclusive as de segurança) ficam legíveis por quem tiver o endereço.

## Decisão

`aguardando o dono`. Recomendação: opção 1.

Enquanto o dono não responde, o código já está no lado seguro (opção 1), que é o que não expõe nada e é simples de desfazer:

- `src/dados/fonteDasFichas.ts` expõe `obterFicha(n)` com as origens `local` (só no modo de desenvolvimento, lê `docs/`) e `banco` (chama `api.painel(n)`); fora do desenvolvimento a origem fica `desligada` até a porta do banco ser publicada.
- `src/paineis/fichas.ts` ficou só com o formato, a conferência e a lista `PAINEIS` (número, endereço, nome).
- `scripts/conferir-pacote.ts` procura em `dist/` três frases tiradas das fichas e falha se achar; roda no `npm run verificar` logo depois do `build`.

Conferência depois da mudança: `npm run build && npx tsx scripts/conferir-pacote.ts` → `0 trechos de ficha em dist/`.

## Consequência

- Até o lote F2-4, o pacote de produção mostrava em cada painel só o nome e "aguardando implantação" (origem `desligada`).
- **23/12/2026, lote F2-4:** a porta foi construída antes das etapas de painel, para o dono ver o conteúdo dos painéis já na primeira entrada: `config.ficha_painel` guarda as 13 fichas, `api.painel(n)` entrega a ficha só a quem está ativo, com as duas etapas e com o painel liberado (os demais recebem erro de permissão), e a origem em `src/dados/fonteDasFichas.ts` passou a `banco`. O pacote público continua sem texto de ficha (`conferir-pacote` → 0 trechos). Aplicação em produção: `docs/plano/APLICACAO-EM-PRODUCAO.md`, lote F2-4.
- Em desenvolvimento (`npm run dev`) os 13 painéis seguem desenhados pela ficha.
- **Trava:** nenhuma publicação da tela (etapa 246) acontece com esta decisão em aberto.
- Se o dono escolher a opção 2: volta-se a ler as fichas no pacote (reverter o trecho de `fonteDasFichas.ts`) e `conferir-pacote` sai do `npm run verificar`; este registro passa a `decidida` com a data.
