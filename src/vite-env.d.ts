/// <reference types="vite/client" />

/** Injetado pelo `vite.config.ts` (bloco `define`): commit curto + data do build. Ver `src/versaoPublicada.ts`. */
declare const __VERSAO_PUBLICADA__: string

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
