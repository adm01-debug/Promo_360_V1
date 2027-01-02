# Troca de autenticador

Todo usuário do Promo 360 entra com senha e código do aplicativo autenticador (Q14). Quem perde o
celular ou o aplicativo não consegue passar da segunda etapa. O painel **não** troca o autenticador
sozinho: isso seria uma porta para alguém que só descobriu a senha.

## O caminho

1. **A pessoa pede.** Em `/entrar`, depois da senha, na etapa do código: "Perdi o autenticador" →
   "Registrar o pedido de troca". A tela chama `api.pedir_troca_autenticador()` (a única chamada que
   funciona só com a senha), mostra "Pedido registrado" e não revela dado algum. Um pedido aberto por
   usuário.
2. **A pessoa procura o dono ou o desenvolvedor.** A identidade é confirmada **fora do sistema**:
   pessoalmente ou por ligação para o número que a empresa já tem. Mensagem de texto pedindo a troca não
   basta.
3. **O dono ou o desenvolvedor remove o fator antigo** no console de autenticação do Supabase (usuário →
   fatores → remover). O painel não cria nem recria usuário (Q52); a senha não é trocada neste passo.
4. **O dono ou o desenvolvedor registra a troca** na administração (`api.admin_registrar_troca_autenticador`),
   com o motivo ("identidade conferida por telefone em …"). O pedido passa a "atendido" e a ação entra no
   histórico de alterações, com autor.
   Cada pedido é atendido uma vez: a segunda tentativa é recusada com o motivo na tela, e para outra
   troca a pessoa registra um novo pedido.
5. **A pessoa entra com a senha** e a tela leva ao cadastro do autenticador novo.

## Quem vê os pedidos

Só o dono e o desenvolvedor, na administração (`api.admin_pedidos_recuperacao`). Pedido aberto há mais
de um dia útil deve ser cobrado: sem o autenticador a pessoa não trabalha no painel.

## Outras saídas tratadas pela tela

- **Sessão terminada.** O banco recusou a sessão (resposta 401): a tela tenta renovar; se não der, volta
  para `/entrar` com "Sua sessão terminou. Entre de novo." e, depois de entrar, retorna à página em que a
  pessoa estava.
- **Tela parada.** Sem uso pelo tempo do parâmetro `sessao.inatividade_min` (proposta inicial: 30
  minutos, ajustável na administração), a tela sai sozinha.
- **Acesso encerrado.** Quando o DP desliga a pessoa, a conta do painel é desativada no mesmo dia. A
  tela mostra "Seu acesso foi encerrado. Procure o Departamento Pessoal." e sai. No banco, conta
  desativada não lê nada, mesmo com a sessão ainda aberta.

## O que ainda falta

- ~~A tela da administração que lista os pedidos e registra a troca~~ — **feita em 31/12/2026**:
  `src/administracao/Recuperacoes.tsx` em `/administracao/recuperacao`, nona entrada do menu da administração.
  Lista quem espera, avisa a quantidade, marca o aberto com pílula e registra o atendimento com motivo.
  Ela usa a função `api.admin_pedidos_recuperacao`, que já está em produção.
- ~~Aplicar os lotes F2-2 e F2-3 em produção~~ — **aplicados em 23/12/2026** (`supabase/migrations/REGISTRO.json`),
  com o usuário master criado. Continua faltando o **usuário do desenvolvedor** (etapa 049): é o dono quem
  informa o nome, e enquanto ele não existir ninguém tem o perfil `dev` para conferir a tela com conta real.
- Conferir o registro do atendimento com conta real: a captura de tela usa um acesso de faz de conta e um
  banco respondido por um dublê local, então gravar de verdade contra a produção continua por provar.
