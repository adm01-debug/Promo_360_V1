/**
 * Identificador da versao publicada (etapa 246): o commit curto e a data do build, injetados pelo
 * `vite.config.ts` no momento de gerar o pacote. Serve para conferir, no rodape da tela, que o que esta
 * no ar e o mesmo commit da `main`.
 */
export const VERSAO_PUBLICADA: string =
  typeof __VERSAO_PUBLICADA__ === 'string' ? __VERSAO_PUBLICADA__ : 'desenvolvimento'
