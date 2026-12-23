-- Desfaz 20261223200200_ingestao_chave_da_fonte.sql. Não apaga segredo do Vault (as chaves gravadas
-- pelo dono ficam; removê-las é passo manual do procedimento docs/operacao/chaves-das-fontes.md).
drop function if exists ingestao.chave_da_fonte(text);
