// Roda antes de cada arquivo de teste. Com a máquina cheia, uma tela carregada sob demanda passa de 1 s para
// aparecer e o `findBy…` desistia sem a tela estar errada.
if (typeof document !== 'undefined') {
  const { configure } = await import('@testing-library/react')
  configure({ asyncUtilTimeout: 5_000 })
}
export {}
