/**
 * Camada fixa atrás de tudo e a moldura da janela (máscara com a cor da página e aro de 1 px).
 * Só decoração: nenhum texto fica direto sobre ela.
 */
export function Fundo() {
  return (
    <>
      <div aria-hidden="true" data-fundo className="fundo-profundo" />
      <div aria-hidden="true" data-moldura="mascara" className="moldura moldura-mascara" />
      <div aria-hidden="true" data-moldura="aro" className="moldura moldura-aro" />
    </>
  )
}
