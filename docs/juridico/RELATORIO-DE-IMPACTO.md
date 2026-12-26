# Relatório de impacto sobre dados pessoais — Promo 360 (rascunho para o advogado)

Etapa 238. Escrito em 26/12/2026 a partir do código e do banco. **Não é parecer:** toda base legal está em branco até o advogado
responder (perguntas em `PERGUNTAS-PENDENTES.md`). Prazos de guarda e propostas: `POLITICA-DE-RETENCAO.md`.

**Situação hoje:** nenhum dado de colaborador real entrou no painel. As 8 chaves jurídicas estão desligadas. As tabelas
marcadas com * só existem depois de aplicar as migrations pendentes.

## 1. Para que o painel trata dado de pessoa

Dar ao dono (e a quem ele liberar) a visão de presença, produtividade, atendimento e risco, para decidir e agir. O painel só
lê os sistemas donos; não cria, não altera e não exporta dado de ninguém.

## 2. O que é guardado, tabela por tabela

| Tabela | O que identifica a pessoa | Para quê | Quem lê | Base legal |
|---|---|---|---|---|
| `nucleo.pessoa_ref` | chave do DP, nome de exibição, chefe | separar número por pessoa | todo usuário ativo, com as duas etapas | aguarda advogado (A01) |
| `nucleo.setor` | chave de quem coordena | avisar o coordenador | idem | aguarda advogado (A01) |
| `nucleo.posto_ref` | titular do posto | posto descoberto | idem | aguarda advogado (A01, A09) |
| `nucleo.cobertura_ref` | quem cobre quem | substituição | idem | aguarda advogado (A01) |
| `nucleo.cargo`, `nucleo.unidade`, `nucleo.empresa_emissora` | nome do cargo, da unidade e da empresa (não de pessoa) | filtros | idem | não é dado pessoal |
| `nucleo.termo_ciencia_ref` * | quem assinou o termo | travar o monitoramento | dono e desenvolvedor | aguarda advogado (A03, A04) |
| `medida.recorte` | chave da pessoa no número | número por pessoa | só quem tem liberação de dado por pessoa | aguarda advogado (A01) |
| `medida.caso` * | chave da pessoa em cada caso (falta, atraso, ligação) | lista por trás do número | idem, e termo onde há chave | aguarda advogado (A01, A15) |
| `medida.trecho_do_dia` | trechos do dia de uma pessoa | linha do dia | só o dono, com chave e termo | aguarda advogado (A41, A06) |
| `medida.indicador` | marca se o número tem série por pessoa (não identifica ninguém) | regra | quem vê o painel | não é dado pessoal |
| `alerta.regra` | grupo que recebe (papel, não pessoa) | envio | quem vê o painel | não é dado pessoal |
| `alerta.entrega` | a quem o aviso foi | provar o envio | dono e desenvolvedor (este sem a lista de presença) | aguarda advogado (A01) |
| `config.destinatario_aviso` | pessoa que recebe aviso | envio | dono e desenvolvedor | execução do trabalho (aguarda A01) |
| `config.excecao_pessoa` | pessoa com limite próprio e o motivo | regra de posto | dono e desenvolvedor | aguarda advogado (A09) |
| `config.chave` | quem assinou o parecer e quem ligou | prova da liberação | dono e desenvolvedor | obrigação de demonstrar |
| `config.historico_alteracao` | quem mudou cada configuração | auditoria | dono e desenvolvedor | obrigação de demonstrar |
| `acesso.usuario`, `acesso.perfil` | usuário do painel e perfil | entrar e separar o que vê | o próprio, o dono e o desenvolvedor | execução do trabalho |
| `acesso.permissao_painel`, `acesso.permissao_dado_sensivel` | quem liberou o quê a quem | controle de acesso | a própria pessoa, o dono e o desenvolvedor | obrigação de demonstrar |
| `acesso.registro_acesso` | quem abriu dado de quem, e quando | auditoria | dono e desenvolvedor | obrigação de demonstrar |
| `acesso.pedido_recuperacao` | usuário que pediu novo autenticador | recuperar o acesso | dono e desenvolvedor | execução do trabalho |

**Não entra em nenhuma tabela:** CPF, telefone, e-mail, endereço, salário individual, motivo de atestado ou outro dado de saúde.
Campo com isso faz o registro ser recusado na entrada. O canal de aviso anônimo guarda só mês, desfecho e quantidade.

## 3. Proteções que já existem no código

1. Duas etapas obrigatórias para ler qualquer coisa; sem elas, nada volta.
2. Número por pessoa só com liberação do dono; folha, advertência, atestado e margem têm liberação própria.
3. Sentinela por pessoa, tempo fora, comparação e linha do dia atrás de chave desligada; ligar exige parecer e termo.
4. Com a chave ligada, só aparece quem assinou a versão do termo registrada nela *.
5. Cada leitura de dado sensível fica no registro de acesso.
6. Nenhuma exportação, impressão ou cópia pela tela.
7. Nenhum alerta sobre pessoa nasce sem chave e termo; nada dispara punição, desconto ou prêmio.

**A conferir com o advogado:** o desenvolvedor (TI) lê o registro de acesso, as exceções de pessoa e as entregas de aviso, e o manual
da casa diz que a TI não vê dado de negócio (DD-96).

## 4. Finalidade, necessidade e equilíbrio (a preencher com o advogado)

| Cruzamento | Finalidade | Há caminho menos invasivo? | Equilíbrio |
|---|---|---|---|
| Ponto × câmera × computador, por pessoa | posto descoberto e risco de furto | contagem por setor, sem nome (já é o padrão) | aguarda advogado (A02, A06, A09) |
| Ligações e mensagens por pessoa | atendimento ao cliente | tempo de resposta por equipe | aguarda advogado (A13, A16) |
| Comparação entre pessoas | decisão do dono (Q41) | média do grupo sem nomes | aguarda advogado (A35, A36) |
| Sentinela (tela e teclas) | vazamento de informação | registro de saída de arquivo, sem tela | aguarda advogado (A27, A28) — o guia da ANPD é contrário ao registro de teclas |

## 5. Riscos em aberto

- Base legal indefinida: nada por pessoa deve ser ligado antes.
- O motivo do atestado foi pedido pelo dono e **não** entra (A45).
- Reconhecimento facial: dado biométrico; segue desligado (A19, A20).
- Não há prazo legal definido para várias guardas (A24, A44).
