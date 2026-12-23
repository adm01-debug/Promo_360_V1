import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Parâmetro do endereço que guarda o que a gaveta está mostrando: `?detalhe=P07.F1.I01`. */
export const PARAMETRO_DA_GAVETA = 'detalhe'

/**
 * O estado da gaveta mora no endereço: abrir cria uma entrada no histórico (o "voltar" do
 * navegador fecha) e o endereço com `?detalhe=` pode ser reaberto.
 */
export function useGaveta() {
  const [parametros, setParametros] = useSearchParams()
  const codigo = parametros.get(PARAMETRO_DA_GAVETA)

  const abrir = useCallback(
    (novo: string) => {
      setParametros((atuais) => {
        const proximos = new URLSearchParams(atuais)
        proximos.set(PARAMETRO_DA_GAVETA, novo)
        return proximos
      })
    },
    [setParametros],
  )

  const fechar = useCallback(() => {
    setParametros(
      (atuais) => {
        const proximos = new URLSearchParams(atuais)
        proximos.delete(PARAMETRO_DA_GAVETA)
        return proximos
      },
      { replace: true },
    )
  }, [setParametros])

  return { codigo, aberta: codigo !== null, abrir, fechar }
}
