# Acessibilidade do sistema de design

O que a Fase 1 garante e como conferir. Uso no computador (Q2), tema claro e escuro (Q10).

## O que é conferido por máquina

| O quê | Como | Resultado |
|---|---|---|
| Marcação, nomes, papéis e estados de cada componente, em cada estado, nos dois temas | `npx vitest run src/design/acessibilidade.test.tsx` (axe-core 4.14 pela `vitest-axe`) | 51 testes, zero violação |
| Contraste de cada par texto × fundo usado | `npx tsx scripts/conferir-contraste.ts` (entra no `npm run verificar`) | 78 pares, `0 abaixo do mínimo` |
| Teclado de cada componente (Enter, Espaço, Tab, setas, Esc) | testes de cada componente em `src/design/*.test.tsx` e `src/casca/*.test.tsx` | verdes |

O axe roda no jsdom, que não desenha: por isso o contraste é calculado à parte, direto dos tokens. Mínimos: 4,5:1 para texto; 3:1 para ícone, anel de foco e borda de controle.

## Regras da casa

1. **Estado nunca vem só pela cor.** `Pilula`, `Semaforo`, `ListaAtencao` e `LinhaDoDia` trazem ícone, texto ou padrão de preenchimento além do tom. A cor de destaque (verde-limão) nunca indica estado.
2. **Foco visível.** Anel de 2 px, afastado 2 px, na cor `--foco`: verde fechado no claro (8,3:1 sobre o cartão), verde-limão no escuro (12,4:1).
3. **Tudo por teclado, com elemento nativo.** Botão é `<button>`, ligação é `<a href>`, seletor é `<select>`. Nenhum `div` clicável.
4. **Área clicável mínima de 40 px** (`min-h-10`; botões de texto têm 44 px). Exceção: os trechos da `LinhaDoDia` têm 40 px de altura e a largura do tempo que representam.
5. **Movimento reduzido.** Com `prefers-reduced-motion`, a gaveta não desliza (só surge), o esqueleto não pisca e nenhuma transição roda.
6. **Mais contraste.** Com `prefers-contrast: more`, o cartão perde o brilho e ganha borda forte.
7. **Gaveta.** `role="dialog"`, `aria-modal`, foco preso, Esc fecha, foco volta a quem abriu.
8. **Sem acesso não revela nada**: nem o conteúdo, nem a contagem.

## Limite conhecido

A cor de destaque como **série de gráfico** no tema claro tem 1,5:1 contra o cartão branco (é o verde-limão da referência, decisão Q92). Não é a única forma de ler o dado: todo gráfico tem texto alternativo com primeiro valor, último valor e período, e o número está escrito ao lado. No escuro o contraste é 12,4:1. O par é impresso pelo `conferir-contraste.ts` em "Só informados".

- A busca do topo não tem borda de 3:1 contra o fundo (como na referência): o campo é reconhecido pelo ícone de lupa e pelo rótulo. Fica em "só informados" no `conferir-contraste`. Com `prefers-contrast: more` o campo ganha contorno.
- O desenho dentro do disco de ícone é enfeite (`aria-hidden`); o nome vem sempre escrito ao lado.

## Roteiro manual só com teclado

Conferido no navegador de verdade (Chromium, pelo `scripts/capturar-telas.ts`) na prévia local da casca. Resultado de cada passo em `docs/design/conferencia-visual/CONFERENCIA.md`, seção "Teclado".

| Passo | Como | Estado |
|---|---|---|
| 1. Entrar | Tab até e-mail, senha e "Entrar"; código da segunda etapa | **NÃO VERIFICADO**: sem ambiente configurado a tela não mostra o formulário, e entrar exige conta real com duas etapas |
| 2. Trocar de painel | Tab até a barra lateral, setas para descer, Enter | ok |
| 3. Abrir a gaveta | Tab até um cartão de número, Enter | ok; o foco entra e fica preso na gaveta |
| 4. Fechar a gaveta | Esc; o foco volta ao cartão | ok |
| 5. Trocar o tema | Tab até "Tema escuro", Espaço | ok; sobrevive a recarregar |
| 6. Sair | Tab até "Sair", Enter | botão alcançado por Tab; **sair de verdade NÃO VERIFICADO**: exige sessão real |
