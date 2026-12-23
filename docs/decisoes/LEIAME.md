# Registro de decisões

Lugar único das decisões de arquitetura e de governança do Promo 360. As decisões de negócio do dono (Q1 em diante) continuam em `docs/MELHORIAS-E-DECISOES.md`, seção 1; aqui fica **como** o sistema é construído e o que cada portão do dono liberou.

## Como registrar

1. Copie `0000-modelo.md` para `NNNN-assunto-curto.md`, com o próximo número livre.
2. Preencha todos os campos. Decisão que cabe ao dono fica `aguardando o dono` até ele responder; a resposta entra com a data e, quando houver, o código da decisão (Qnn).
3. Decisão não se apaga nem se reescreve: quando muda, nasce um registro novo que cita o anterior, e o anterior ganha a linha "substituída por NNNN".
4. O registro entra na mesma PR da etapa que o criou. O andamento das etapas fica em `docs/plano/PROGRESSO.md`.

## Índice

| Nº | Assunto | Estado |
|---|---|---|
| 0001 | Espinha do plano: esquemas, rotinas e edge functions de nomes fixos | decidida |
| 0002 | Verificação automática (CI) no GitHub | decidida (Q72): sem workflow |
| 0003 | Proteção da `main` e modelo de PR | aguardando o dono |
| 0004 | Troca das credenciais expostas em 23/12/2026 | aguardando o dono |
| 0005 | Cópia de segurança externa do banco | aguardando o dono |
| 0006 | Texto das fichas fora do pacote público da tela | aguardando o dono (código já no lado seguro) |
| 0007 | Hospedagem da tela | decidida (Q71): Cloudflare, sem custo |
