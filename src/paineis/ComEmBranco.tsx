import { SUA_META, VALOR_A_INFORMAR } from '../design/textosDeEstado'

/** As lacunas do texto da ficha (meta e valor atual) aparecem por extenso e em cinza, no lugar em que estão. */
export function ComEmBranco({ texto }: { texto: string }) {
  return texto.split(/(\[(?:SUA META|VALOR ATUAL)\])/).map((parte, i) =>
    i % 2 === 1 ? (
      <span key={i} data-em-branco className="whitespace-nowrap font-semibold text-cinza-texto">
        {parte.includes('META') ? SUA_META : VALOR_A_INFORMAR}
      </span>
    ) : (
      parte
    ),
  )
}
