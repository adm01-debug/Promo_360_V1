/** Marca provisória e neutra: o logotipo oficial (única peça com a cor da marca) ainda não está no repositório. */
export function Marca() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-destaque text-xs font-bold text-sobre-destaque"
      >
        360
      </span>
      <span className="text-lg font-semibold tracking-tight">Promo 360</span>
    </div>
  )
}
