# Chaves de leitura das fontes

Cada sistema dono entrega ao Promo 360 **uma chave só de leitura** da própria porta `indicadores-360`.
Ela mora no Vault do banco do Promo 360 e em nenhum outro lugar: nem em código, commit, PR, mural,
conversa, registro de erro ou `ingestao.execucao_coleta`.

## Nomes

| O quê | Onde fica | Nome |
|---|---|---|
| Chave de leitura da porta | Vault do banco (`vault.secrets`) | `promo360_leitura_<fonte>` |
| Segredo da assinatura dos avisos | segredo da edge `receber-aviso` (`PROMO_EVENTOS_WEBHOOK_SECRETS`) | `promo360_hmac_<fonte>` |

`<fonte>` é o código de `ingestao.fonte` (`fast`, `dp`, `champions`…). A tabela guarda só o **nome** do
segredo (`nome_segredo_vault`); o valor é lido por `ingestao.chave_da_fonte(fonte)`, que só a rotina de
coleta executa (`anon`, `authenticated` e `service_role` recebem erro de permissão).

## Quem grava

O dono ou o desenvolvedor, no painel do Supabase do projeto oficial (Vault → novo segredo), colando a
chave recebida do sistema dono **por canal privado**. Agente de IA não lê, não digita e não repete a
chave. Depois de gravar:

1. Conferir, sem ver o valor: `select name, created_at from vault.secrets where name = 'promo360_leitura_<fonte>'` → 1 linha.
2. O irmão `20261223200200_ingestao_chave_da_fonte.verify.sql` continua só com `ok`.
3. A fonte só é ligada (`ativa`, `url_porta`, `ligada_em`) na etapa de integração dela (F5), com a data
   de estreia combinada no mural.

## Rotação (sem parar a coleta)

1. O sistema dono cria a chave nova e mantém a antiga válida (duas chaves válidas ao mesmo tempo).
2. O dono ou o desenvolvedor atualiza o segredo `promo360_leitura_<fonte>` no Vault com a chave nova.
3. Conferir a coleta seguinte: `ingestao.execucao_coleta` da fonte com `resultado = 'ok'`.
4. Só então o sistema dono revoga a chave antiga.

Se a coleta devolver `401` ou `403`, a fonte fica marcada (`credencial_recusada_em`) e aparece no painel
Sistemas; o painel **não** tenta outra chave sozinho.

## Em caso de exposição

Chave que apareceu em conversa, commit, PR, imagem ou registro é chave exposta, mesmo por um minuto.

1. Avisar o dono e o chat do sistema dono (sem repetir a chave).
2. O sistema dono revoga a chave exposta na hora e emite outra.
3. Gravar a nova no Vault (passos de "Quem grava") e conferir a coleta seguinte.
4. Registrar data, hora e fonte em `docs/decisoes/` (sem o valor) e rodar `gitleaks detect --log-opts="--all"`.
5. A fonte fica "com erro" entre a revogação e a gravação da chave nova; isso é esperado e não é escondido.
