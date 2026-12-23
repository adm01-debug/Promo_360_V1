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

- A tela da administração que lista os pedidos e registra a troca (as funções do banco já existem).
- Aplicar os lotes F2-2 e F2-3 em produção (`docs/plano/APLICACAO-EM-PRODUCAO.md`); até lá o pedido não
  tem onde ser gravado.
