/**
 * Marca provisória e neutra. O logotipo oficial ainda não foi entregue pelo dono
 * (docs/decisoes/0008-logotipo.md): quando chegar, o arquivo vai para src/assets/marca/ e entra aqui.
 * Sem cor inventada: preto, branco e cinza.
 */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className={`flex items-center ${compacta ? 'gap-0' : 'gap-2.5'}`}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-texto text-[0.625rem] font-bold tracking-tight text-superficie"
      >
        360
      </span>
      <span className={compacta ? 'sr-only' : 'truncate text-[1.0625rem] font-semibold uppercase tracking-[0.18em]'}>Promo 360</span>
    </div>
  )
}
