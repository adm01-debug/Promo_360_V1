/**
 * Marca provisória e neutra. O logotipo oficial ainda não foi entregue pelo dono
 * (docs/decisoes/0008-logotipo.md): quando chegar, o arquivo vai para src/assets/marca/ e entra aqui.
 * Sem cor inventada: preto, branco e cinza.
 */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className={`flex items-center ${compacta ? 'gap-0' : 'gap-3'}`}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-bolha bg-texto text-legenda font-bold tracking-tight text-superficie"
      >
        360
      </span>
      <span className={compacta ? 'sr-only' : 'truncate text-subtitulo font-semibold uppercase tracking-marca'}>Promo 360</span>
    </div>
  )
}
