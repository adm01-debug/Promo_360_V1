import { beforeEach, expect, it, vi } from 'vitest'
import { recarregarQuandoSairVersaoNova } from './versaoNova'

beforeEach(() => sessionStorage.clear())

it('recarrega uma vez quando o arquivo da versão antiga sumiu, e não entra em laço', () => {
  const recarregar = vi.fn()
  recarregarQuandoSairVersaoNova(recarregar)
  const falhar = () => {
    const evento = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(evento)
    return evento.defaultPrevented
  }
  expect(falhar()).toBe(true)
  expect(falhar()).toBe(false)
  expect(recarregar).toHaveBeenCalledTimes(1)
})
