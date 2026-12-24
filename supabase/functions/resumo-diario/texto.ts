/**
 * Texto do resumo diário das 8h (etapa 102). Função pura: recebe o que `alerta.dados_do_resumo(dia)`
 * devolveu e monta o texto. Resume, não inventa número: o que não tem fonte sai "sem dado", nunca zero
 * nem o valor da véspera. Decisão Q80: o resumo NÃO traz "mensagens", "contatos ativos" nem
 * "execuções de automação".
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
export type NumeroDoResumo = {
  rotulo: string;
  codigo: string | null;
  valor: number | null;
  unidade: string | null;
  estado: string;
};

export type DadosDoResumo = {
  dia: string;
  dia_da_semana: number;
  numeros: NumeroDoResumo[];
  entregas_paradas: NumeroDoResumo;
  entregue_sem_faturamento: NumeroDoResumo;
  contas_da_semana?: NumeroDoResumo | null;
  alertas: { regra: string; nome: string; quantidade: number }[];
  atencao: { titulo: string; quantidade: number; gravidade: string }[];
  mais_atencao: number;
  semaforo: { painel: number; cor: string; motivo: string }[];
  corte_dos_dados: string;
  link: string;
};

/** Rótulos que o dono mandou tirar do resumo (Q80). Se aparecerem nos dados, são ignorados. */
export const FORA_DO_RESUMO = /mensagens|contatos ativos|execu[cç][oõ]es de automa[cç][aã]o/i;

const NUMERO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export function valorOuSemDado(n: NumeroDoResumo | null | undefined): string {
  if (!n || n.valor === null || n.valor === undefined || n.estado === 'sem_dado' || n.estado === 'aguardando_implantacao') {
    return 'sem dado';
  }
  const texto = NUMERO.format(n.valor);
  const sufixo = n.unidade ? ` ${n.unidade}` : '';
  return n.estado === 'historico_em_formacao' ? `${texto}${sufixo} (histórico em formação)` : `${texto}${sufixo}`;
}

export function montarResumo(dados: DadosDoResumo): string {
  const linhas: string[] = [`Promo 360 · resumo de ${dados.dia.split('-').reverse().join('/')}`];

  linhas.push('', 'Números');
  for (const n of dados.numeros.filter((n) => !FORA_DO_RESUMO.test(n.rotulo))) {
    linhas.push(`- ${n.rotulo}: ${valorOuSemDado(n)}`);
  }
  linhas.push(`- ${dados.entregas_paradas.rotulo}: ${valorOuSemDado(dados.entregas_paradas)}`);
  linhas.push(`- ${dados.entregue_sem_faturamento.rotulo}: ${valorOuSemDado(dados.entregue_sem_faturamento)}`);
  // Contas da semana só às segundas.
  if (dados.dia_da_semana === 1 && dados.contas_da_semana) {
    linhas.push(`- ${dados.contas_da_semana.rotulo}: ${valorOuSemDado(dados.contas_da_semana)}`);
  }

  linhas.push('', 'Precisa da sua atenção');
  if (dados.atencao.length === 0) linhas.push('- nada aberto agora');
  for (const a of dados.atencao) linhas.push(`- ${a.titulo}${a.quantidade > 1 ? ` (${a.quantidade})` : ''}`);
  if (dados.mais_atencao > 0) linhas.push(`- mais ${dados.mais_atencao}`);

  if (dados.alertas.length > 0) {
    linhas.push('', 'Alertas do dia');
    for (const a of dados.alertas) linhas.push(`- ${a.nome}${a.quantidade > 1 ? ` (${a.quantidade})` : ''}`);
  }

  const foraDoVerde = dados.semaforo.filter((s) => s.cor !== 'verde');
  if (dados.semaforo.length > 0) {
    linhas.push('', 'Semáforo');
    for (const s of foraDoVerde) linhas.push(`- painel ${s.painel}: ${s.cor} (${s.motivo})`);
    const verdes = dados.semaforo.length - foraDoVerde.length;
    if (verdes > 0) linhas.push(`- as outras ${verdes} áreas estão verdes`);
  }

  linhas.push('', `Dados até ${dados.corte_dos_dados}. Detalhe no painel: ${dados.link}`);
  return linhas.join('\n');
}
