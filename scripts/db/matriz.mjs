#!/usr/bin/env node
// Gera docs/banco/MATRIZ-DE-ACESSO.md a partir de supabase/tests/rls/matriz.sql (a matriz que o
// teste de banco executa). O documento nunca é editado à mão.
// Uso: node scripts/db/matriz.mjs            grava o documento
//      node scripts/db/matriz.mjs --conferir  reprova se o documento estiver diferente da matriz
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const FONTE = `${RAIZ}supabase/tests/rls/matriz.sql`
const DESTINO = `${RAIZ}docs/banco/MATRIZ-DE-ACESSO.md`

const PERSONAGENS = [
  ['sem_sessao', 'Sem sessão', 'quem não entrou'],
  ['aal1', 'Só a senha', 'entrou com a senha e ainda não passou pela segunda etapa'],
  ['leitor_sem', 'Leitor sem painel', 'conta ativa, nenhum painel liberado'],
  ['leitor_com', 'Leitor com painel', 'conta ativa com o painel 7 (Gravação) liberado'],
  ['coordenador', 'Coordenador Comercial', 'painéis 2 e 3 e o dado sensível "margem"'],
  ['master', 'Dono', 'perfil master'],
  ['dev', 'Desenvolvedor', 'perfil dev'],
  ['inativo', 'Conta desativada', 'tinha o painel 7; a conta foi desativada'],
]
const LINHA = /^\s*\('([^']+)', '(linhas|bool|exec|autoriza)', \$\$(.*)\$\$, '([a-z ]+)'\)[,;]?$/

const linhas = []
for (const texto of readFileSync(FONTE, 'utf8').split('\n')) {
  const achado = LINHA.exec(texto)
  if (achado) linhas.push({ objeto: achado[1], tipo: achado[2], sonda: achado[3], esperado: achado[4].split(' ') })
}
if (linhas.length === 0) {
  console.error(`erro: nenhuma linha da matriz lida em ${FONTE}`)
  process.exit(1)
}
const torta = linhas.find((l) => l.esperado.length !== PERSONAGENS.length)
if (torta) {
  console.error(`erro: a linha de ${torta.objeto} não tem ${PERSONAGENS.length} esperados`)
  process.exit(1)
}

const ESQUEMAS = [
  ['nucleo', 'Referências da empresa (pessoas, setores, postos, escalas, feriados) e a régua de dias e horas úteis'],
  ['acesso', 'Quem entra, com qual perfil, e o que o dono liberou'],
  ['config', 'Valores ajustáveis, metas, limites, chaves jurídicas e o histórico de alterações'],
  ['api', 'A única superfície que a tela enxerga'],
]
const palavra = (p) => (p === 'nao' ? 'não' : p)
const celula = (texto) => texto.replace(/\|/g, '\\|')

let saida = `# Matriz de acesso do banco

> Gerado por \`npm run db:matriz\` a partir de \`supabase/tests/rls/matriz.sql\`. Não edite à mão:
> mude a matriz, rode o teste (\`npm run db:testar\`) e gere de novo.

Cada linha é uma sonda que o teste de banco executa como cada personagem; o que está escrito aqui é o
que o teste exige. Objeto novo sem linha na matriz reprova o teste.

**Vocabulário:** \`negado\` = o banco recusa (erro de permissão) · \`vazio\` = responde sem nenhuma linha ·
\`responde\` = devolve linha ou executa · \`sim\` / \`não\` = resposta de uma função de permissão.

**Tipo da sonda:** \`linhas\` conta linhas · \`bool\` lê verdadeiro ou falso · \`exec\` tem de executar sem erro ·
\`autoriza\` mede só a porta (chama com argumentos vazios; a escrita em si é provada nos testes de cada etapa).

## Personagens

| Coluna | Quem é |
|---|---|
${PERSONAGENS.map(([, nome, descricao]) => `| ${nome} | ${descricao} |`).join('\n')}

Todos são fictícios e existem só no banco descartável de teste.
`
for (const [esquema, descricao] of ESQUEMAS) {
  const doEsquema = linhas.filter((l) => l.objeto.startsWith(`${esquema}.`))
  if (doEsquema.length === 0) continue
  saida += `\n## ${esquema}\n\n${descricao}.\n\n`
  saida += `| Objeto | Sonda | ${PERSONAGENS.map(([, nome]) => nome).join(' | ')} |\n`
  saida += `|---|---|${PERSONAGENS.map(() => '---').join('|')}|\n`
  for (const l of doEsquema) {
    saida += `| \`${celula(l.objeto)}\` | \`${celula(l.sonda)}\` (${l.tipo}) | ${l.esperado.map(palavra).join(' | ')} |\n`
  }
}
saida += `\nTotal: ${linhas.length} sondas × ${PERSONAGENS.length} personagens.\n`

if (process.argv.includes('--conferir')) {
  if (!existsSync(DESTINO) || readFileSync(DESTINO, 'utf8') !== saida) {
    console.error('erro: docs/banco/MATRIZ-DE-ACESSO.md está diferente da matriz. Rode: npm run db:matriz')
    process.exit(1)
  }
  console.log(`matriz em dia: ${linhas.length} sondas`)
} else {
  writeFileSync(DESTINO, saida)
  console.log(`matriz gravada: ${linhas.length} sondas em docs/banco/MATRIZ-DE-ACESSO.md`)
}
