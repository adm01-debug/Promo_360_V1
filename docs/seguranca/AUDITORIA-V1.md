# Auditoria de segurança da V1

25/12/2026. Produção foi só lida. O que virou teste roda em todo `npm run verificar`.

| Conferência | Resultado em produção | Teste que mantém |
|---|---|---|
| Tabela sem controle por linha | 0 | `127_auditoria_de_seguranca.sql` |
| Tabela que não exige as duas etapas | 0 | idem |
| Tabela ou visão acessível a quem não entrou | 0 | idem |
| Tabela em que quem entrou grava direto | 0 | idem |
| Visão que ignora a permissão de quem consulta | 0 | idem |
| Função privilegiada sem `search_path` fixo | 0 | idem |
| Função da tela aberta a quem não entrou | 0 | idem |
| Leitura que responde só com a senha, sem o segundo fator | não conferida em produção; 0 no banco descartável | idem, e `rls/matriz.sql` |
| Esquemas expostos | só `api` (os outros respondem 406) | — |
| Segredo no histórico do git | 0 (2 alarmes falsos: o nome do segredo no cofre) | `gitleaks` |
| Falha conhecida em biblioteca que vai para a tela | 0 (`npm audit --omit=dev`) | — |
| Texto das fichas no pacote público | 0 | `conferir-pacote` |
| Política de conteúdo, moldura, tipo e endereço | no ar | `cabecalhos.test.ts` |

O teste foi conferido ao contrário: uma tabela e uma função abertas de propósito reprovaram em 5 dos 9 itens, pelo nome.

## Corrigido nesta auditoria

- O endereço também responde em `http://`. Entrou `Strict-Transport-Security`: depois da primeira visita, o navegador só usa `https`. A primeira visita digitada com `http://` continua possível; fechar isso de vez depende de domínio próprio com redirecionamento.

## Saída de dado

A regra é "nenhuma informação sai do sistema". `src/seguranca/nada-sai.test.ts` reprova exportar, baixar, copiar, compartilhar, imprimir e biblioteca de planilha ou PDF. A página impressa sai em branco.

Saídas aceitas: o aviso pelo Zapp (texto do alerta e link) e abrir o item no sistema dono. Foto da tela não tem como ser impedida por site.

## Em aberto

- Entrada com sessão real sem o segundo fator, em produção: não conferida.
- Cópia de segurança do banco: não existe (`docs/operacao/COPIA-DE-SEGURANCA.md`).
