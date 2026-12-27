# O que foi pedido no chat e ainda não está implementado (26/12/2026)

Pedido do dono em 26/12. Lidas todas as mensagens dele desde 23/12, as respostas longas e os próximos passos propostos, e
comparados com o código da `main`, o banco de produção (só leitura) e a `main` de 16 sistemas donos e do kit de tarefas.
Complementa `PROGRESSO.md` (as 250 etapas) e `MATRIZ-FONTES.md` (de onde vem cada número).

## 1. Falta construir no Promo 360 e o quadro não mostrava com clareza

| # | Pedido do dono | O que falta | Evidência |
|---|---|---|---|
| L1 | Tudo por colaborador e departamento; três empresas juntas e separadas (Q31, Q54) | **Construído em 26/12, depois da auditoria** (`20270114000000`, aplicada em 27/12; falta o DP e o Finance mandarem). Antes: nenhuma função gravava pessoas, setores, cargos, escalas, feriados e empresas | `grep "insert into nucleo\."` só acha `nucleo.unidade`; produção: 0 pessoas, 0 setores, 0 empresas |
| L2 | Ticket médio por vendedor, cliente e ramo; margem por vendedor, produto, pedido e cliente; lista do maior ao menor (23/12 11:44, Q41) | **Construído em 26/12** (`20270116000000`, aplicada em 27/12; falta os sistemas mandarem o detalhe). Antes: a tela filtrava um de cada vez | nenhuma função de `api` devolve um número aberto por dimensão |
| L3 | Ligações: para quem e quanto tempo; quem faltou, quem está de atestado, quem atrasou (23/12 11:44 a 11:48) | **Construído em 26/12** (`20270117000000`, aplicada em 27/12; falta os sistemas mandarem os casos). Antes: o contrato só levava número | `supabase/contratos/indicadores-360.v1.schema.json`, `$defs.item` |
| L4 | Resumos de mensagens, ligações e e-mails (Q35) | Sem tabela, porta nem tela | etapas 134 e 225 `a fazer`; `medida.resumo_ia` não existe |
| L5 | Avisos por WhatsApp **e e-mail** (Q9, Q15) | O envio por e-mail não existe: volta "sem canal" | `supabase/functions/enviar-aviso/handler.ts:6-8` |
| L6 | Falhas do n8n no painel (pedido trazido pelo chat do n8n em 25/12) | Fonte e tipo de aviso não cadastrados | `PERGUNTAS-PENDENTES.md`, D10 |
| L7 | 274 alertas | 56 vigiam um número; 25 pedem mudança no motor; 6 o próprio painel calcula | `NUMEROS-POR-SISTEMA.md` |
| L8 | Componentes próprios de cada painel (jornada do pedido na Visão geral, barra do mês, matrizes) | **Em parte, no mesmo dia:** barra do mês, faturado dia a dia e jornada da Visão geral ligados ao dado real (#75 a #77), relógio do orçamento no Comercial (#78) e caixa em 13 semanas (#74, #81). Faltam os demais (vários pedem divisão que os indicadores não trazem) | etapas 142 a 203 `em curso` |
| L9 | Indícios do cruzamento Visão × Sentinela × tarefas (Q42) e canal anônimo (Q62) | Canal anônimo **construído em 26/12** (`20270119000000`, aplicada em 27/12; falta o DP criar o canal). Os indícios do cruzamento seguem não iniciados | etapas 211 e 214 |
| L10 | Vigia de fora e monitor de erros da tela | Projeto criado no Sentry em 26/12, sem código | etapa 247 |
| L11 | Gráficos no padrão da referência (Q91) | **Construído em 26/12:** o detalhe de cada número e o cartão da capa (#77) desenham o histórico real; no ar desde 27/12 (`20270116000000` aplicada) | `MoldeDePainel.tsx`, `desenhosDoNumero`; nenhuma ocorrência de `serie_diaria` em `src/` |
| L12 | Botão "delegar", que abre o quadro de tarefas do sistema dono (Q57) | **Construído em 26/12**: "Delegar" abre o quadro que o sistema dono mandar (`20270118000000`, aplicada em 27/12) | nenhuma ocorrência de "delegar" em `src/` |
| L13 | Abrir a tela da fila de cada sistema (Q68) | **Construído em 26/12**: "Abrir a fila" com o endereço que o dono mandar (mesma migration, aplicada em 27/12) | etapa 139 |
| L14 | Marca "estimativa pelo histórico do cliente" ao dividir a previsão por empresa (Q65, Q90) | **Construído em 26/12**: a marca aparece nas previsões sobre orçamentos com uma empresa escolhida | etapa 219 |
| L15 | Quais trilhas valem para cada função, na administração (Q29) | **Construído em 27/12** (`20270121000000`, falta aplicar): o campo está na tela de regras de tempo fora | `src/administracao/RegrasPosto.tsx` |

## 2. Construído e testado, fora de produção

**Atualização de 27/12/2026:** as três mudanças abaixo, e as outras seis pendentes, foram aplicadas em produção com a
aprovação do dono (`APLICACAO-EM-PRODUCAO.md`).

| Mudança | Efeito |
|---|---|
| `20270111000000` | espaço do banco e mensagens recusadas no painel Sistemas |
| `20270112000000` | cartões das 20 previsões |
| `20270113000000` | só aparece quem assinou o termo de ciência |

A função `resumo-diario` está escrita e responde 404: não foi publicada.

## 3. Depende de outros sistemas

- Só o **Champions** está ligado (números a partir de 05/01/2027).
- **Fast:** a porta está na `main`, mas não no ar: a checagem automática de 25/12 23:53 falhou e o deploy não rodou. A PR #1190
  (data-limite de despacho, espera de arte e de material) segue aberta.
- **Os outros 15 sistemas** não têm a porta na `main`: DP, Finance, Supply, Estoki, Loggi, Lalamove, Design, Gifts, Singu,
  Zapp, Hello, Fuxico, Fator X, Sentinela e Visão.
- **Zapp:** o cadastro do "promo_360" está feito desde 24/12. O envio segue desligado porque o Zapp não tem telefone nenhum e os
  do DP são de teste; liga quando houver celulares reais.
- **Cópia de segurança:** a rotina semanal de 25/12 19:00 não copiou nenhum sistema ("Nenhum token em tokens.txt"). Além disso, o
  Promo 360 ainda não está na lista dela: a PR #6 do `backup-supabase` está aberta desde 23/12.

## 4. Depende do dono

Lista e situação em `docs/juridico/PERGUNTAS-PENDENTES.md`, seção D. As que mais travam: cadastro das pessoas reais no DP (os
resumos de 24 e 25/12 ficaram `sem_destinatario`), acesso da Danila (Q78), Coordenador Comercial, coordenadores de RH e de setor,
desenvolvedor, terceira empresa, caixa mínimo, metas dos OKRs (3 de 109 com meta), logotipo, advogado (47 perguntas) e contador (46).

## 5. Combinado no chat, fora do Promo 360

- Três chaves expostas em repositórios públicos (GitHub e Supabase no Sentinela, Google no Visão), apontadas ao dono em 24/12: não há
  registro no chat de que foram trocadas. A troca exige o login do dono.
- 28 repositórios seguem públicos; o Promo 360 é privado. A decisão ficou com o dono (24/12).
- Chave antiga do DP exposta no histórico do código: troca não registrada.
- Sentry do DP: PR #2024 aberta. Gitleaks do DP: PR #1989 aberta.
- Celulares: só o Bitrix tem reais; em 24/12 faltavam 29 e 3 estavam incompletos.

## 6. Decidido não fazer

Trocar a senha do banco (dono, 23/12), comprar o template, frete com veículo próprio, trazer dado do passado e apagar registros.

## 7. Não verificado

Entrada real sem a segunda etapa; números iguais nas duas pontas; envio real de WhatsApp; uso do painel com dado real.
