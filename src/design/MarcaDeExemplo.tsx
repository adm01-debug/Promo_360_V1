import { MARCA_DE_EXEMPLO } from './textosDeEstado'

/** Marca de todo cartão e bloco preenchido pelo modo de exemplo: borda tracejada, nunca cor de estado. */
export function MarcaDeExemplo({ className = '' }: { className?: string }) {
  return (
    <span
      data-marca-de-exemplo
      className={`inline-flex shrink-0 items-center rounded-pilula border border-dashed border-borda-controle px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-suave ${className}`.trim()}
    >
      {MARCA_DE_EXEMPLO}
    </span>
  )
}
