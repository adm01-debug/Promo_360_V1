# Estrutura de pastas da tela

Segue a seção 3.5 da espinha. Pasta só nasce com arquivo real; as que ainda não existem estão na segunda tabela, com a etapa que as cria.

## O que existe hoje

| Pasta | O que guarda | Arquivos |
|---|---|---|
| `src/design/` | Sistema de design (Fase 1): tokens, fonte, formato de número e data, textos de estado, ícones e os componentes base. Desenho puro: **não importa `src/dados/`**; é a única pasta que importa `lucide-react` | `tokens.css`, `fonte.css`, `tema.ts`, `formato.ts`, `estado.ts`, `textosDeEstado.ts`, `icones.ts`, os componentes (`CartaoNumero.tsx`, `Gaveta.tsx`, `TabelaIndicadores.tsx`…), `graficos/`, `catalogo/` (página interna `/dev/componentes`, só em desenvolvimento), `teste/` |
| `src/dados/` | A única pasta que fala com o banco: cliente do Supabase (só o esquema `api`), tipos gerados, permissões, registro de acesso, parâmetros e a fonte das fichas. **Só ela importa `@supabase/supabase-js`** | `cliente.ts`, `banco.tipos.ts` (gerado), `usePermissoes.ts`, `registroDeAcesso.ts`, `parametros.ts`, `trocaDeAutenticador.ts`, `fonteDasFichas.ts`, `useRecorte.ts` (empresa, período e nível no endereço), `useSaudeFontes.ts` (saúde e idade do dado por fonte, de `api.saude_fontes`), `contrato.ts` (conferência do esquema JSON do contrato `indicadores-360`) |
| `src/auth/` | Entrada em duas etapas, sessão, rota protegida, quem vê o quê, autenticador perdido e saída por inatividade | `Entrar.tsx`, `PerdiAutenticador.tsx`, `PaginaInicial.tsx`, `ProvedorDeAcesso.tsx`, `RotaProtegida.tsx`, `acesso.ts`, `contexto.ts`, `permissoes.ts`, `inatividade.ts` |
| `src/casca/` | Barra lateral, topo e marca | `Casca.tsx`, `TrilhoLateral.tsx`, `gruposDeNavegacao.ts`, `Topo.tsx`, `saudacao.ts`, `Marca.tsx`, `MolduraDaEntrada.tsx` (fundo e painel de marca das telas de entrada), `previa/` (casca sem login, só em desenvolvimento, para conferir por imagem) |
| `src/exemplo/` | Modo de exemplo, só do perfil master: a chave do topo, a faixa "DADOS DE EXEMPLO" e os valores de demonstração gerados na tela (nunca do banco), baixados só quando a chave é ligada. Nasce desligado a cada carga da página | `modo.ts`, `contexto.ts`, `ProvedorDeExemplo.tsx`, `ChaveDeExemplo.tsx`, `FaixaDeExemplo.tsx`, `dadosDeExemplo.ts` |
| `src/paineis/` | Formato e conferência das fichas, lista dos 13 painéis, registro endereço → página, a página genérica e o molde único de painel | `fichas.ts`, `registro.ts`, `PaginaPainel.tsx`, `MoldeDePainel.tsx`, `CapaDaVisaoGeral.tsx`, `BlocosDoPainel.tsx`, `natureza.ts` (silhueta e formato deduzidos do nome do número), `codigos.ts`, `textos.ts` |
