// A casca da administração (etapa 227): o menu das nove telas e a tela aberta.
import { NavLink, Outlet } from 'react-router-dom'
import { useTituloDaPagina } from '../useTituloDaPagina'

const TELAS = [
  { caminho: 'parametros', nome: 'Parâmetros' },
  { caminho: 'metas', nome: 'Metas' },
  { caminho: 'alertas', nome: 'Alertas' },
  { caminho: 'destinatarios', nome: 'Quem recebe' },
  { caminho: 'tempo-fora', nome: 'Tempo fora' },
  { caminho: 'usuarios', nome: 'Usuários' },
  { caminho: 'recuperacao', nome: 'Recuperação' },
  { caminho: 'chaves', nome: 'Chaves jurídicas' },
  { caminho: 'historico', nome: 'Histórico' },
] as const

export function Administracao() {
  useTituloDaPagina('Administração')
  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-cabecalho font-semibold tracking-tight">Administração</h1>
        <p className="text-corpo text-suave">Área só do dono e do desenvolvedor. Toda mudança pede o motivo e fica no histórico.</p>
      </header>
      <nav aria-label="Telas da administração" className="flex flex-wrap gap-2">
        {TELAS.map((tela) => (
          <NavLink
            key={tela.caminho}
            to={`/administracao/${tela.caminho}`}
            className={({ isActive }) =>
              `inline-flex min-h-controle-m items-center rounded-pilula border px-4 text-corpo font-medium ${
                isActive ? 'border-destaque bg-destaque-suave text-destaque-texto' : 'border-borda bg-superficie text-texto hover:bg-realce'
              }`
            }
          >
            {tela.nome}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </article>
  )
}
