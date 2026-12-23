# Referência visual do Promo 360

**Decisão do dono (Q91, 23/12/2026):** a referência visual principal é o template "Kinora" da Aniq UI (`https://www.aniq-ui.com/en/templates/next-js-fitness-dashboard-template`). Ela vale sobre toda menção a "MO CRM", "vidro líquido" e ao protótipo antigo nas etapas 013 a 032 do plano.

O template é pago e não foi comprado. **Reproduzimos a linguagem visual com código próprio; não copiamos código, imagem nem ícone dele.** As capturas em `docs/design/referencia/` são só para conferência visual e não entram no pacote da tela.

| Captura | O que mostra |
|---|---|
| `referencia/kinora-claro-atencao.png` | Tema claro: cartões de número com mini-barras, lista "precisa de atenção", tendência, dois números grandes com lista. É o molde da tela de entrada de cada painel |
| `referencia/kinora-claro-visao-geral.png` | Tema claro: barra lateral aberta, anéis, rosca, barras e linha |
| `referencia/kinora-escuro-visao-geral.png` | Tema escuro: trilho lateral recolhido só com ícones |

## A linguagem (o que reproduzir)

- **Fundo e superfície.** Claro: fundo cinza muito claro, cartão branco. Escuro: fundo quase preto (`#050506`), cartão um degrau acima (`#0e1011`) com brilho muito sutil no topo. Sem desfoque de vidro pesado.
- **Cartão.** Canto bem arredondado (cerca de 20 px no cartão, 10 px nos controles), borda de 1 px quase invisível (no escuro, branco a 10%), sombra mínima. Respiro interno generoso (24 px).
- **Uma cor de destaque só: verde-limão** (`#9ae600`), como no Kinora. Decisão do dono (Q92, 23/12/2026). Token `--destaque`. Sobre o verde-limão o texto é sempre escuro (texto branco não tem contraste). No tema claro, texto e ícone na cor de destaque usam um tom mais fechado do mesmo verde, para passar no contraste; o tom exato sai da etapa 013 com a conferência de contraste. O resto é preto, cinza e branco.
- **Semáforo separado do destaque.** Verde, amarelo e vermelho são só estado (ok, atenção, crítico). Como o destaque também é verde, o "ok" do semáforo usa um verde diferente (mais fechado e azulado) e **estado nunca vem só pela cor**: sempre com ícone e texto. A cor de destaque nunca indica estado.
- **Tipografia.** Inter. Título de cartão em peso 600; número grande em peso 600 com algarismos tabulares; rótulo pequeno em cinza; unidade menor e mais clara ao lado do número ("72 BPM", "812 / 1.000").
- **Barra lateral.** Aberta: ícone e texto, grupos com título pequeno em maiúsculas, item ativo em pílula clara com a cor de destaque. Recolhida: trilho só de ícones. O botão de recolher fica no topo.
- **Topo.** Enxuto: busca, seletor de empresa e período (no lugar do idioma), botão de tema, sino de alertas e usuário.
- **Cartão de número.** Ícone em círculo à esquerda, rótulo acima, valor grande, legenda abaixo e mini-gráfico de barras à direita. Cartão sem dado fica esmaecido, nunca some.
- **Lista de atenção.** Título à esquerda e contagem em cor de estado à direita ("4 precisam de ação"); linhas com avatar ou ícone, motivo em cor de estado na segunda linha e botão de ação por linha; "ver mais" no rodapé.
- **Gráficos.** Anel e rosca de traço grosso com ponta arredondada; barras com topo arredondado e degradê para transparente; linha com pontos e área em degradê suave; grade pontilhada discreta; rótulo flutuante no ponto em foco. Seletor de período em pílula dentro do cartão.
- **Cabeçalho de página.** Saudação pequena, título grande, uma frase de orientação e as ações principais à direita.

## O que não trazer

- Foto ou ilustração decorativa (o corpo humano, os banners de motivação).
- Cartão de "sequência de dias", conquistas e qualquer pontuação de pessoa.
- A marca e o nome Kinora.

## Onde isso entra no plano

Etapas 013 (tokens), 014 (tipografia), 015 (fundo e superfície), 016 (ícones e logotipo), 017 a 026 (componentes), 027 (trilho), 028 (topo), 031 (casca) e 032 (conferência por imagem, agora contra estas três capturas).
