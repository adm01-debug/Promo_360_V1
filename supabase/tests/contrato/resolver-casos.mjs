// Apoio de 081_contrato.sh: lê os casos de contrato, troca os marcadores de tempo (@agora-30s, @hoje…)
// pela hora de agora, com o mesmo resolvedor do simulador de fonte, e imprime um caso por linha.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolverMarcadores } from '../../../ferramentas/simulador-fonte/servidor.mjs';

const pasta = join(dirname(fileURLToPath(import.meta.url)), 'casos');
const agora = new Date();
for (const arquivo of readdirSync(pasta).filter((a) => a.endsWith('.json')).sort()) {
  const caso = JSON.parse(resolverMarcadores(readFileSync(join(pasta, arquivo), 'utf8'), agora));
  if (`${caso.nome}.json` !== arquivo) throw new Error(`o nome do caso em ${arquivo} não bate com o do arquivo`);
  console.log(JSON.stringify(caso));
}
