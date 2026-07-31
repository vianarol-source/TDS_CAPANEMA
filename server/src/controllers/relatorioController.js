import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { resolveReportPeriod } from '../lib/period.js';
import { TIPO_COLHEITA, CATEGORIA_DESPESA } from '../lib/enums.js';

function buildServicoWhere(query, range) {
  const { safraId, tipoColheita, clienteId, situacaoRecebimento } = query;
  const where = { deletedAt: null };
  if (safraId) where.safraId = Number(safraId);
  if (tipoColheita) where.tipoColheita = tipoColheita;
  if (clienteId) where.clienteId = Number(clienteId);
  if (situacaoRecebimento) where.situacaoRecebimento = situacaoRecebimento;
  if (range) where.dataInicio = { gte: range.dataInicio, lte: range.dataFim };
  return where;
}

function buildDespesaWhere(query, range) {
  const { safraId, categoria, situacaoDespesa } = query;
  const where = { deletedAt: null };
  if (safraId) where.safraId = Number(safraId);
  if (categoria) where.categoria = categoria;
  if (situacaoDespesa) where.situacao = situacaoDespesa;
  if (range) where.dataCompra = { gte: range.dataInicio, lte: range.dataFim };
  return where;
}

async function loadBase(query) {
  const range = resolveReportPeriod(query);
  const servicoWhere = buildServicoWhere(query, range);
  const despesaWhere = buildDespesaWhere(query, range);

  const [servicos, despesas, vendasGrao] = await Promise.all([
    prisma.servico.findMany({ where: servicoWhere, include: { cliente: true } }),
    prisma.despesa.findMany({ where: despesaWhere }),
    prisma.vendaGrao.findMany({
      where: { deletedAt: null, ...(query.safraId ? { safraId: Number(query.safraId) } : {}) },
    }),
  ]);

  const servicoIds = servicos.map((s) => s.id);
  const recebimentos = await prisma.recebimento.findMany({
    where: { deletedAt: null, servicoId: { in: servicoIds } },
  });

  return { servicos, despesas, vendasGrao, recebimentos, range };
}

function recebidoPorServicoMap(recebimentos) {
  const map = new Map();
  for (const r of recebimentos) {
    map.set(r.servicoId, (map.get(r.servicoId) || 0) + Number(r.valorRecebido));
  }
  return map;
}

export const geral = asyncHandler(async (req, res) => {
  const { servicos, despesas, vendasGrao, recebimentos, range } = await loadBase(req.query);
  const recebidoMap = recebidoPorServicoMap(recebimentos);

  const faturado = servicos.reduce((s, v) => s + Number(v.valorTotal), 0);
  const recebidoClientes = recebimentos.reduce((s, v) => s + Number(v.valorRecebido), 0);
  const receitaVendasGrao = vendasGrao.reduce((s, v) => s + Number(v.valorTotal), 0);
  const receitas = recebidoClientes + receitaVendasGrao;
  const totalDespesas = despesas.reduce((s, v) => s + Number(v.valorTotal), 0);
  const resultado = receitas - totalDespesas;
  const aReceber = servicos.reduce((s, servico) => {
    if (['RECEBIDO', 'CANCELADO'].includes(servico.situacaoRecebimento)) return s;
    return s + Math.max(Number(servico.valorTotal) - (recebidoMap.get(servico.id) || 0), 0);
  }, 0);
  const aPagar = despesas.filter((d) => d.situacao !== 'PAGA').reduce((s, v) => s + Number(v.valorTotal), 0);
  const alqueiresTotais = servicos.reduce((s, v) => s + Number(v.alqueiresColhidos), 0);

  res.json({
    periodo: range,
    receitas,
    despesas: totalDespesas,
    resultado,
    aReceber,
    aPagar,
    alqueiresTotais,
    valorMedioPorAlqueire: alqueiresTotais ? faturado / alqueiresTotais : 0,
    custoMedioPorAlqueire: alqueiresTotais ? totalDespesas / alqueiresTotais : 0,
    resultadoMedioPorAlqueire: alqueiresTotais ? resultado / alqueiresTotais : 0,
  });
});

export const porCultura = asyncHandler(async (req, res) => {
  const { servicos, despesas, recebimentos } = await loadBase(req.query);
  const recebidoMap = recebidoPorServicoMap(recebimentos);

  const linhas = TIPO_COLHEITA.map((tipo) => {
    const servicosTipo = servicos.filter((s) => s.tipoColheita === tipo);
    const despesasTipo = despesas.filter((d) => d.tipoCulturaServico === tipo);
    const faturado = servicosTipo.reduce((s, v) => s + Number(v.valorTotal), 0);
    const recebido = servicosTipo.reduce((s, v) => s + (recebidoMap.get(v.id) || 0), 0);
    const despesasValor = despesasTipo.reduce((s, v) => s + Number(v.valorTotal), 0);
    const alqueires = servicosTipo.reduce((s, v) => s + Number(v.alqueiresColhidos), 0);
    return {
      tipoColheita: tipo,
      quantidadeServicos: servicosTipo.length,
      alqueires,
      faturado,
      recebido,
      despesas: despesasValor,
      resultado: recebido - despesasValor,
      valorMedioPorAlqueire: alqueires ? faturado / alqueires : 0,
    };
  }).filter((l) => l.quantidadeServicos > 0 || l.despesas > 0);

  res.json(linhas);
});

export const porCliente = asyncHandler(async (req, res) => {
  const { servicos, recebimentos } = await loadBase(req.query);
  const recebidoMap = recebidoPorServicoMap(recebimentos);

  const porClienteMap = new Map();
  for (const s of servicos) {
    const key = s.clienteId;
    if (!porClienteMap.has(key)) {
      porClienteMap.set(key, { cliente: s.cliente, servicos: [], alqueires: 0, faturado: 0, recebido: 0 });
    }
    const entry = porClienteMap.get(key);
    const recebido = recebidoMap.get(s.id) || 0;
    entry.servicos.push({
      id: s.id,
      tipoColheita: s.tipoColheita,
      dataInicio: s.dataInicio,
      alqueiresColhidos: s.alqueiresColhidos,
      valorTotal: s.valorTotal,
      recebido,
      situacaoRecebimento: s.situacaoRecebimento,
    });
    entry.alqueires += Number(s.alqueiresColhidos);
    entry.faturado += Number(s.valorTotal);
    entry.recebido += recebido;
  }

  const linhas = [...porClienteMap.values()].map((entry) => ({
    ...entry,
    aReceber: entry.faturado - entry.recebido,
  }));

  res.json(linhas);
});

export const porCategoria = asyncHandler(async (req, res) => {
  const { despesas } = await loadBase(req.query);

  const linhas = CATEGORIA_DESPESA.map((categoria) => {
    const despesasCategoria = despesas.filter((d) => d.categoria === categoria);
    return {
      categoria,
      quantidade: despesasCategoria.length,
      total: despesasCategoria.reduce((s, v) => s + Number(v.valorTotal), 0),
    };
  }).filter((l) => l.quantidade > 0);

  res.json(linhas);
});
