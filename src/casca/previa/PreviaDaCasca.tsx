// Prévia da casca SEM login — só existe em desenvolvimento (`npm run dev`), em /dev/casca.
// Serve para conferir a casca e os 13 painéis por imagem e por teclado sem conta real
// (scripts/capturar-telas.ts). Não há dado de negócio: os painéis leem só o texto das fichas, que em
// desenvolvimento vem de docs/. A administração fica de fora: ela fala com o banco. Fica fora do pacote de produção; scripts/conferir-pacote.ts confere.
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ContextoDeAcesso, type Acesso } from '../../auth/contexto'
import { RotaProtegida } from '../../auth/RotaProtegida'
import { ehDev, SEM_PERMISSOES } from '../../auth/permissoes'
import { EstadoVazio } from '../../design/EstadoVazio'
import { PAINEIS } from '../../paineis/fichas'
import { RotaDoPainel } from '../../paineis/registro'
import { PaginaDeEstado } from '../../PaginaDeEstado'
import { PaginaNaoEncontrada } from '../../PaginaNaoEncontrada'
import { Casca } from '../Casca'

const Catalogo = lazy(() => import('../../design/catalogo/Catalogo'))

export const AVISO_DA_PREVIA = 'prévia da casca em desenvolvimento — sem login e sem números da empresa'

/**
 * `/dev/casca/...?como-master` mostra a prévia como o perfil master a vê (com a chave do modo de
 * exemplo), para a captura das telas. `/dev/casca/...?como-leitor` a mostra como o leitor a vê: só
 * os painéis comuns, sem a administração. Lidos uma vez, na abertura da página.
 */
const PARAMETROS = new URLSearchParams(window.location.search)
const COMO_MASTER = PARAMETROS.has('como-master')
const COMO_LEITOR = !COMO_MASTER && PARAMETROS.has('como-leitor')

/** Painéis do perfil leitor: os mesmos de `docs/plano/PLANO.md` da conferência de permissões. */
const PAINEIS_DO_LEITOR = [2, 7]

const ACESSO_DE_PREVIA: Acesso = {
  etapa: 'autenticado',
  usuario: { id: 'previa', email: 'previa@exemplo.invalid' },
  sessaoExpirada: false,
  erro: null,
  sair: async () => {},
  conferirDeNovo: async () => {},
  // Perfil de mentira, só desta prévia: todos os painéis e o catálogo de componentes, sem administração.
  permissoes: {
    situacao: 'pronto',
    permissoes: {
      perfil: COMO_MASTER ? 'master' : COMO_LEITOR ? 'leitor' : 'dev',
      paineis: COMO_LEITOR
        ? PAINEIS.filter((painel) => PAINEIS_DO_LEITOR.includes(painel.n)).map((painel) => painel.n)
        : PAINEIS.map((painel) => painel.n),
      dadosSensiveis: [],
      podeAdministrar: COMO_MASTER,
      ativo: true,
    },
  },
}

/** Mesmo perfil, mas sem nenhum painel liberado: serve para ver o estado "sem acesso" sem conta real. */
const ACESSO_DE_PREVIA_SEM_ACESSO: Acesso = {
  ...ACESSO_DE_PREVIA,
  permissoes: {
    situacao: 'pronto',
    permissoes: {
      ...SEM_PERMISSOES,
      perfil: 'leitor',
      paineis: [],
    },
  },
}

export default function PreviaDaCasca() {
  return (
    <BrowserRouter basename="/dev/casca">
      <ContextoDeAcesso.Provider value={ACESSO_DE_PREVIA}>
        <Routes>
          <Route element={<Casca />}>
            <Route index element={<Navigate to={`/painel/${PAINEIS[0]?.slug}`} replace />} />
            <Route path="painel/:slug" element={<RotaDoPainel />} />
            <Route
              path="dev/componentes"
              element={
                <Suspense fallback={<EstadoVazio tipo="carregando" tamanho="pagina" />}>
                  <Catalogo podeVer={COMO_MASTER || ehDev(ACESSO_DE_PREVIA.permissoes?.permissoes)} />
                </Suspense>
              }
            />
            <Route path="administracao" element={<PaginaDeEstado aba="Administração" tipo="sem-dado" titulo="Administração" detalhe="Fica fora da prévia: ela fala com o banco." />} />
            <Route
              path="sem-permissao"
              element={
                <ContextoDeAcesso.Provider value={ACESSO_DE_PREVIA_SEM_ACESSO}>
                  <RotaProtegida painel="da-rota" />
                </ContextoDeAcesso.Provider>
              }
            />
            <Route path="*" element={<PaginaNaoEncontrada />} />
          </Route>
        </Routes>
        <p
          role="note"
          className="fixed bottom-5 right-5 z-aviso rounded-pilula bg-texto px-3 py-2 text-legenda font-semibold text-superficie shadow-sombra-2"
        >
          {AVISO_DA_PREVIA}
        </p>
      </ContextoDeAcesso.Provider>
    </BrowserRouter>
  )
}
