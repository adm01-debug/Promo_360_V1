# Guia de uso do painel — para o dono

Este guia explica, em linguagem de negócio, o que cada cor, selo e aviso do painel quer dizer.
Ele acompanha a tela **Guia de uso** (endereço `/guia`), que abre só para quem entrou com as duas etapas de acesso e mostra os mesmos textos ao vivo. Se algo mudar na tela, este documento muda junto (etapa 249).

> **Aviso sobre exemplos.** Este guia não traz nenhum número seu nem inventado. Quando aparece uma palavra entre aspas, é o texto exato que você vê na tela.

## 1. Como ler a primeira tela

1. Entre com o seu usuário e o código de 6 números do autenticador. Não existe cadastro de conta aqui: quem cria o acesso é o Departamento Pessoal, pela tela de acesso do sistema.
2. Abra a **Visão geral** no menu da esquerda e leia de cima para baixo: primeiro o que pede decisão, depois se o mês vai fechar, depois como está cada área.
3. Cada cartão traz um número, uma cor (o semáforo), a meta quando existe e de qual sistema o número veio.
4. O menu da esquerda lista só os painéis liberados para o seu usuário. Se nenhum aparecer, quem libera é o dono, em **Administração, Usuários**.

O painel apenas mostra. Ele **não aprova, não altera e não exporta** nada dos outros sistemas. Para agir, clique no item e resolva no sistema onde ele nasce.

## 2. "Precisa da sua atenção"

No topo da Visão geral há o bloco **"Precisa da sua atenção"**. Ele mostra no máximo 7 itens, um por causa, e cada item indica a empresa e o motivo. Clicar no item abre o sistema onde ele se resolve.

- Quando não há nada pendente, o bloco diz **"nada pede a sua atenção agora"**.
- Se o sistema ainda não entrega o número que alimenta o bloco, aparece o desenho reservado: **"o desenho aparece quando a fonte for ligada"**.

## 3. O semáforo e o cinza

Cada cartão ou linha tem uma cor que resume a situação frente à meta:

| Cor | Texto na tela | O que quer dizer |
|---|---|---|
| Verde | "ok" | Está dentro do combinado. |
| Amarelo | "atenção" | Saiu do combinado, mas ainda dá para corrigir. Se ficar assim por mais de 5 dias úteis, vira crítico sozinho. |
| Vermelho | "crítico" | Passou do limite. Olhe hoje. |
| Cinza | "sem dado" | Não há número para julgar. Cinza nunca quer dizer que está tudo bem. |

A forma acompanha a cor: verde é um círculo cheio, amarelo é um triângulo, vermelho é um quadrado e cinza é um círculo vazado. Ao lado aparece há quanto tempo o item está naquela cor.

**Sem meta não há cor.** Enquanto você não disser a meta em **Administração, Metas**, o painel mostra o selo **"meta a definir"** e não pinta o número de verde nem de vermelho.

## 4. De onde vem cada número

Todo número traz o sistema de origem e a hora. Os selos que aparecem são:

- **"Fonte: <nome do sistema>"** e **"atualizado <há quanto tempo>"** — o número foi lido desse sistema naquela hora. Passe o mouse para ver a data e a hora exatas.
- **"sem hora de atualização"** — a leitura veio do sistema, mas ele não informou quando o número foi medido.
- **"desatualizado"** (pílula âmbar com relógio) — o número é mais velho do que deveria, ou o sistema de origem parou de responder. Confira antes de decidir. Se a última nova tentativa falhou, continua na tela o último número bom, com a hora daquela leitura boa.
- **"fonte: aguardando implantação"** — o sistema que teria esse número ainda não foi ligado ao painel. Quando se sabe qual sistema trará o número, aparece também **"virá de <sistema>"** e o lugar do gráfico fica vazio, com **"o desenho aparece quando a fonte for ligada"**.
- **"exemplo"** — o número é inventado e só existe com a chave "dados de exemplo" ligada; nunca se mistura com os seus (ver seção 11).
- **"sem dado"** — não houve número para aquele período ou filtro (ver seção 7).

O botão **"Abrir no <sistema>"** leva ao sistema de origem, em outra aba. É a única ação que sai do painel, e ela só leva, não altera nada.

## 5. Escolher empresa, período e detalhe

- **Empresa** e **período** ficam no topo da tela e valem para todos os painéis. Em Empresa, **"Todas as empresas"** junta o conjunto; enquanto as empresas emissoras não estiverem ligadas, o seletor mostra **"empresas emissoras: aguardando implantação"**.
- O botão **Filtros** mostra os filtros que existem naquele painel, como cliente, fornecedor, pedido ou pessoa.
- **Descer de empresa a pessoa:** escolha a empresa e depois a pessoa no filtro. Com uma pessoa escolhida, aparece o botão para abrir a **ficha** dela; com um pedido escolhido, aparece o botão para ver **onde ele esperou** (o caminho do pedido).
- **Filtro sem número:** o painel mostra por escrito que não há número para o filtro. Ele nunca mostra o total geral no lugar do número filtrado.

## 6. Previsões e "posso confiar?"

Previsão aparece sempre com uma **faixa**, do pior ao melhor caso, e com o quanto ela acertou antes. Cada previsão traz um selo dizendo como foi feita:

| Selo | O que quer dizer |
|---|---|
| "Baseada em fatos" | Soma do que já está contratado ou agendado. |
| "Estimativa simples" | Projeção pela média do que já aconteceu. |
| "Modelo testado" | Conta que já foi comparada com o que aconteceu de verdade. |

- **"acerto ainda não medido"** — ainda não há histórico suficiente para dizer o quanto a previsão erra.
- **"previsão sem faixa não é exibida"** — quando não há como calcular o pior e o melhor caso, a previsão não aparece. O painel não mostra chute solto.
- No acerto, aparece quanto o método **errou em média** (porcentagem). A página **Posso confiar?** (no menu, dentro de Previsões) reúne o acerto de cada método.

## 7. Os estados vazios: o que cada um quer dizer

Quando não há número, o painel diz por que, sempre em cinza (nunca em verde):

| Texto na tela | O que quer dizer |
|---|---|
| "sem dado" | O sistema está ligado, mas não mandou nada para este período ou filtro. Não é zero. |
| "aguardando implantação" | O sistema que tem esse número ainda não foi ligado ao painel. O detalhe diz: "o sistema de origem ainda não entrega este número". |
| "histórico em formação" | Já há número, mas ainda poucos dias para comparar. |
| "você não tem acesso a este conteúdo" | O conteúdo existe para outra pessoa, ou ainda não foi liberado. O dono libera em Administração, Usuários. |
| "não foi possível carregar" | A leitura falhou. Se já havia um número, ele continua na tela com a hora da última leitura boa. Use **"Tentar de novo"**. |

Enquanto a leitura está em andamento aparece **"carregando"**.

**Gráficos com poucos dias:** quando o histórico ainda tem menos pontos do que o gráfico precisa, aparece "histórico em formação" no lugar do gráfico. Um dia sem leitura fica como falha no gráfico; o painel não inventa o número que faltou.

**Ficha com campo em branco:** onde falta a meta ou o valor aparece **"meta a definir"** ou **"valor a informar"** em cinza, no lugar certo da ficha.

## 8. Alertas, a fase de silêncio e quem recebe

- Todo alerta nasce em silêncio: aparece no painel marcado **"em silêncio"**, mas não manda mensagem a ninguém. Quando a regra estiver acertando, você a promove em **Administração, Alertas**.
- Os alertas de **segurança física** são a exceção: avisam desde o primeiro dia.
- Em **Administração, Alertas** você também ajusta o limite de cada regra. Mudar o limite muda quando o alerta dispara; o texto da regra continua o mesmo.
- **Quem recebe** cada aviso é escolhido em **Administração, Quem recebe**. O destinatário padrão é o coordenador do setor no Departamento Pessoal; se ele mudar lá, muda aqui sozinho. Uma regra pode ter um destinatário próprio.

## 9. Blocos sobre pessoas e as chaves jurídicas

- Comparação entre pessoas, linha do dia e outros blocos sobre pessoas nascem **desligados**.
- Cada um só liga em **Administração, Chaves jurídicas**, com o parecer do advogado e o termo de ciência registrados, e com o código de 6 números do autenticador. Quem não assinou a versão do termo não aparece no bloco.
- **Desligar é imediato.**
- Cada abertura de ficha de colaborador fica registrada no **Histórico**.
- **Comparação lado a lado:** para não expor ninguém, grupo com menos de 5 pessoas aparece como **"grupo pequeno: sem posição"**; e a visão individual traz o aviso **"visão individual: não exibir em tela coletiva"**. Compara-se no máximo 4 pessoas por vez.
- **Linha do dia:** cada trecho aparece como "ativo", "parado", "fora do previsto" ou "sem dado". Sem escala cadastrada, lê-se **"escala não cadastrada"**; se o dado não veio, **"indisponível"**.
- **Canal de aviso anônimo** (painéis Pessoas, Sentinela e Visão): mostra a contagem e o desfecho dos avisos por mês, sem identificar quem avisou e sem botão para abrir o aviso. Não recebe cor de semáforo: zero aviso não quer dizer que está tudo bem.

## 10. Marcas de margem e gargalo

- Na cascata de resultado: **"margem prevista"**, **"margem provisória"** (ainda pode mudar) e **"margem fechada"** (número final).
- Na trilha e na barra de etapas do pedido, **"gargalo"** marca a etapa onde o pedido está parando mais tempo.

## 11. A chave "dados de exemplo"

A chave "dados de exemplo", no topo da tela, mostra o painel cheio com números inventados. Enquanto ela está ligada, aparece uma **faixa de aviso** no pé de todas as telas e os números levam a marca "exemplo". Eles nunca se misturam com os seus. A chave só existe para o perfil master, para você conhecer o painel antes de os sistemas estarem ligados.

## 12. O que cada tela da Administração ajusta

A área **Administração** do menu só aparece para quem administra. Nada é alterado sem motivo escrito, e toda mudança fica no Histórico.

| Tela | O que ajusta |
|---|---|
| Parâmetros | Valores de configuração do painel, agrupados por assunto, cada um com a descrição do que faz. |
| Metas | A meta de cada número, por período. Enquanto falta a meta, o número fica "meta a definir". |
| Alertas | Quais alertas saem do silêncio, o limite de cada regra e a decisão sobre cada um. |
| Quem recebe | Quem recebe cada aviso: por setor (o coordenador do Departamento Pessoal), grupos e destinatário próprio de uma regra só. |
| Tempo fora | Regras de tempo fora do posto. "Não gera advertência: só mostra e avisa quem você escolher." Inclui exceções por pessoa e o turno de cada setor. |
| Usuários | Quem pode ver cada painel e quem administra, e os pedidos de troca do autenticador. |
| Recuperação | Pedidos de recuperação de acesso (quem perdeu o celular do autenticador). |
| Chaves jurídicas | Liga e desliga os blocos sobre pessoas, com parecer e termo registrados; desligar é imediato. |
| Histórico | Tudo o que foi aberto e alterado na administração e quem abriu cada painel. "Nada aqui pode ser alterado nem apagado." |

Listas longas vêm em páginas de 50, com os botões **Mais recentes** e **Mais antigos**.

## 13. O que o painel não faz

- **Não aprova, não altera e não exporta** nada dos outros sistemas. Para agir, clique no item e resolva no sistema dele.
- **Não cria conta:** o acesso é criado pelo Departamento Pessoal; não há cadastro de conta na tela de entrar.
- **Não inventa número:** filtro sem número mostra o vazio; previsão sem faixa não aparece; cinza nunca vira verde.
- **Não manda mensagem de alerta em silêncio:** alerta novo só aparece no painel até você promovê-lo (salvo segurança física).
- **Não registra nem exibe quem avisou no canal anônimo** e não liga blocos sobre pessoas sem o parecer e o termo.

## 14. Lista de conferência (tudo o que a tela mostra tem explicação aqui)

Conferido contra `src/guia/Guia.tsx`, `src/design/textosDeEstado.ts` e os componentes que usam cada texto:

- [x] Cores: ok, atenção, crítico, sem dado.
- [x] Selos de previsão: Baseada em fatos, Estimativa simples, Modelo testado; "acerto ainda não medido"; "previsão sem faixa não é exibida".
- [x] Estados vazios: sem dado, aguardando implantação, histórico em formação, você não tem acesso a este conteúdo, não foi possível carregar; "carregando"; "Tentar de novo".
- [x] Origem: Fonte, atualizado, sem hora de atualização, desatualizado, fonte: aguardando implantação, virá de, o desenho aparece quando a fonte for ligada, exemplo, Abrir no <sistema>.
- [x] Atenção: Precisa da sua atenção, nada pede a sua atenção agora.
- [x] Meta: meta a definir, valor a informar.
- [x] Empresa: Todas as empresas, empresas emissoras: aguardando implantação.
- [x] Pessoas: grupo pequeno: sem posição, visão individual: não exibir em tela coletiva; ativo, parado, fora do previsto, sem dado, escala não cadastrada, indisponível, gargalo.
- [x] Margem: margem prevista, margem provisória, margem fechada.
- [x] Alertas: em silêncio; regras de segurança física avisam desde o primeiro dia.
- [x] O que o painel não faz: não aprova, não altera, não exporta.

## 15. O que ainda falta neste guia (pendências declaradas)

- **Imagens em tema claro e escuro.** Desvio registrado na etapa 249: a tela `/guia` usa os componentes reais no lugar de imagens, para não envelhecer quando o visual mudar. As imagens previstas no plano (tela real, tema claro e escuro, sem nome de colaborador) ficam pendentes até o painel estar publicado num endereço acessível (etapas 245 e 246, que dependem do dono). Até lá, a lista de conferência da seção 14 vale pelo texto.
- **Leitura do dono.** Falta a sua leitura e o registro dela em `docs/validacao/ACEITE-PAINEIS.md` (etapa 245). Até lá a etapa 249 fica "em curso".