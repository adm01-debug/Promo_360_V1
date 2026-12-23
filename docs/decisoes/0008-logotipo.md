# 0008 — Ícones e logotipo oficial

- **Estado:** aguardando o dono (logotipo); decidida (biblioteca de ícones)
- **Data:** 2026-12-23
- **Quem decidiu:** agente (Claude, etapa 016) para a biblioteca; o logotipo depende do dono
- **Etapas afetadas:** 016, 027, 028, 031, 032

## Contexto

A etapa 016 pede ícones de um só traço, de uma só biblioteca, e a marca verdadeira no lugar da provisória (pendência 6 do `AGENTS.md`).

- Ícones: a etapa indica `lucide-react`. Instalada a versão 1.96.0 (dependência nova). Só `src/design/` importa a biblioteca (regra `no-restricted-imports` no `eslint.config.js`); as telas usam `src/design/Icone.tsx`, que importa cada ícone por nome. Nenhum ícone do template de referência foi copiado.
- Logotipo: **não existe arquivo oficial no repositório nem foi entregue**. Depois da Q92 a cor de destaque da tela é o verde-limão e não depende mais do logotipo.

## Opções

1. Esperar o arquivo do dono e manter a marca neutra — custo zero; a casca fica com o quadrado "360" e o nome em texto.
2. Desenhar um logotipo provisório colorido — recusada: inventa identidade que o dono não aprovou.

## Decisão

Opção 1. `src/casca/Marca.tsx` segue neutra (preto, branco e cinza), sem cor inventada.

**Pedido ao dono:** enviar o logotipo do Promo 360 em SVG, uma versão para fundo claro e outra para fundo escuro. Sem SVG, serve PNG com fundo transparente em 512 px ou mais.

**Resposta do dono:** aguardando o dono.

## Consequência

- Com o arquivo: salvar em `src/assets/marca/` e trocar `Marca.tsx`. A cor da marca aparece só dentro de `Marca`; nenhum token novo.
- Sem o arquivo: a etapa 016 fica `aguardando o dono` no `PROGRESSO.md`; nada mais depende dela para seguir.
