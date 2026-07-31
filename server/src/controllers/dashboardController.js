import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { resolvePeriod } from '../lib/period.js';
import { TIPO_COLHEITA } from '../lib/enums.js';

async function loadPeriodData(safraId, dataInicio, dataFim) {
  const dateFilter = safraId ? {} : { gte: dataInicio, lte: dataFim };
  const safraFilter = safraId ? { safraId: Number(safraId) } : {};

  const [servicos, despesas, recebimentos, vendasGrao] = await Promise.all([
    prisma.servico.findMany({
      where: { deletedAt: null, ...safraFilter, ...(safraId ? {} : { dataInicio: dateFilter }) },
    }),
    prisma.despesa.findMany({
      where: { deletedAt: null, ...safraFilter, ...(safraId ? {} : { dataCompra: dateFilter }) },
    }),
    prisma.recebimento.findMany({
      where: { deletedAt: null, ...safraFilter, ...(safraId ? {} : { data: dateFilter }) },
    }),
    prisma.vendaGrao.findMany({
      where: { deletedAt: null, ...safraFilter, ...(safraId ? {} : { data: dateFilter }) },
    }),
  ]);

  return { servicos, despesas, recebimentos, vendasGrao };
}

export const resumo = asyncHandler(async (req, res) => {
  const { safraId } = req.query;
  const { dataInicio, dataFim } = resolvePeriod(req.query);
  const { servicos, despesas, recebimentos, vendasGrao } = await loadPeriodData(safraId, dataInicio, dataFim);

  const totalRecebidoClientes = recebimentos.reduce((s, r) => s + Number(r.valorRecebido), 0);
  const totalRecebidoVendasGrao = vendasGrao.reduce((s, v) => s + Number(v.valorTotal), 0);
  const totalRecebido = totalRecebidoClientes + totalRecebidoVendasGrao;
  const totalDespesas = despesas.reduce((s, d) => s + Number(d.valorTotal), 0);
  const saldo = totalRecebido - totalDespesas;

  const servicoIds = new Set(servicos.map((s) => s.id));
  const recebidoPorServico = new Map();
  const todosRecebimentosDosServicos = await prisma.recebimento.findMany({
    where: { deletedAt: null, servicoId: { in: [...servicoIds] } },
  });
  for (const r of todosRecebimentosDosServicos) {
    recebidoPorServico.set(r.servicoId, (recebidoPorServico.get(r.servicoId) || 0) + Number(r.valorRecebido));
  }
  const valoresAReceber = servicos.reduce((s, servico) => {
    if (servico.situacaoRecebimento === 'RECEBIDO' || servico.situacaoRecebimento === 'CANCELADO') return s;
    const recebido = recebidoPorServico.get(servico.id) || 0;
    return s + Math.max(Number(servico.valorTotal) - recebido, 0);
  }, 0);

  const contasAPagarPendentes = despesas
    .filter((d) => d.situacao !== 'PAGA')
    .reduce((s, d) => s + Number(d.valorTotal), 0);

  const alqueiresColhidos = servicos.reduce((s, v) => s + Number(v.alqueiresColhidos), 0);

  const resultadoPorTipoColheita = TIPO_COLHEITA.map((tipo) => {
    const servicosTipo = servicos.filter((s) => s.tipoColheita === tipo);
    const despesasTipo = despesas.filter((d) => d.tipoCulturaServico === tipo);
    const faturado = servicosTipo.reduce((s, v) => s + Number(v.valorTotal), 0);
    const despesasValor = despesasTipo.reduce((s, v) => s + Number(v.valorTotal), 0);
    const alqueires = servicosTipo.reduce((s, v) => s + Number(v.alqueiresColhidos), 0);
    return {
      tipoColheita: tipo,
      quantidadeServicos: servicosTipo.length,
      alqueires,
      faturado,
      despesas: despesasValor,
      resultado: faturado - despesasValor,
    };
  }).filter((r) => r.quantidadeServicos > 0 || r.despesas > 0);

  res.json({
    periodo: { dataInicio: safraId ? null : dataInicio, dataFim: safraId ? null : dataFim, safraId: safraId ? Number(safraId) : null },
    totalRecebido,
    totalDespesas,
    saldo,
    valoresAReceber,
    contasAPagarPendentes,
    alqueiresColhidos,
    resultadoPorTipoColheita,
  });
});
