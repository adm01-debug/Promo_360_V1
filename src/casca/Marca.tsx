/**
 * Marca provisória e neutra. O logotipo oficial ainda não foi entregue pelo dono
 * (docs/decisoes/0008-logotipo.md): quando chegar, o arquivo vai para src/assets/marca/ e entra aqui.
 * Sem cor inventada: preto, branco e cinza.
 */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-controle bg-texto text-[0.6875rem] font-bold tracking-tight text-superficie"
      >
        360
      </span>
      <span className={compacta ? 'sr-only' : 'text-[0.9375rem] font-semibold uppercase tracking-[0.18em]'}>
        Promo 360
      </span>
    </div>
  )
}
