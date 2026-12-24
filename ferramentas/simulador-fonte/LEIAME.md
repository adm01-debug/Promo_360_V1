# Simulador local de fonte

Faz o papel de um sistema dono na própria máquina, para testar coleta e aviso sem depender de ninguém.
Só Node, sem dependência. Nunca roda contra o projeto oficial e nada dele entra em `supabase/migrations/`.

1. Subir: `npm run simulador` (porta `8787` em `127.0.0.1`; mude com `SIM_PORTA` e `SIM_HOST`).
2. Chamar: `curl http://127.0.0.1:8787/<modo>/indicadores-360`, com `<modo>` em `boa`, `vazia`, `erro500`, `lenta`, `silencio`, `fora_de_ordem`, `repetida`, `versao_desconhecida` ou `caso/<nome>` (os casos de `supabase/tests/contrato/casos/`).
3. Exigir chave: `SIM_CHAVE=<valor local> npm run simulador` (sem `Authorization: Bearer <valor>` responde 401).
   Modo `gateway/indicadores-360`: imita a porta atrás de um gateway que já usa `Authorization` (caso Supabase). Exige `apikey` e `Authorization: Bearer` com a chave pública `chave-publica-do-simulador` e a chave de leitura em `X-Indicadores-Chave`.
4. Enviar aviso assinado à `receber-aviso` local: `SIM_HMAC=<segredo local> npm run simulador -- aviso --url http://127.0.0.1:8789 --tipo gravacao.concluida [--sem-carimbo] [--repetir 3]`.
5. Parar: `Ctrl+C` (ou `kill <pid>`).

Travas: recusa subir se `SUPABASE_URL`, `VITE_SUPABASE_URL` ou `SIM_SUPABASE_URL` apontar para fora de
`localhost`/`127.0.0.1`; só escuta em endereço da máquina ou de rede privada; aviso só vai para endereço local.
A fonte de teste chama-se `simulador` (`tipo = 'teste'`) e é cadastrada só pelos testes de `supabase/tests/`:
todo valor que ela entrega fica marcado pela própria fonte e nunca chega à produção.
