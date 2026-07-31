import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const saldos = asyncHandler(async (req, res) => {
  const movimentacoes = await prisma.movimentacaoEstoque.findMany({ include: { local: true } });
  const map = new Map();
  for (const m of movimentacoes) {
    const key = `${m.localId}::${m.tipoGrao}`;
    const sinal = m.tipoMovimento === 'ENTRADA' ? 1 : -1;
    const atual = map.get(key) || { localId: m.localId, local: m.local, tipoGrao: m.tipoGrao, saldo: 0 };
    atual.saldo += sinal * Number(m.quantidade);
    map.set(key, atual);
  }
  res.json([...map.values()].sort((a, b) => a.local.nome.localeCompare(b.local.nome) || a.tipoGrao.localeCompare(b.tipoGrao)));
});

export const movimentacoes = asyncHandler(async (req, res) => {
  const { localId, tipoGrao, referenciaTipo } = req.query;
  const where = {};
  if (localId) where.localId = Number(localId);
  if (tipoGrao) where.tipoGrao = tipoGrao;
  if (referenciaTipo) where.referenciaTipo = referenciaTipo;
  const items = await prisma.movimentacaoEstoque.findMany({ where, include: { local: true }, orderBy: { data: 'desc' } });
  res.json(items);
});

export const resumoPorCultura = asyncHandler(async (req, res) => {
  const movimentacoes = await prisma.movimentacaoEstoque.findMany();
  const vendas = await prisma.vendaGrao.findMany({ where: { deletedAt: null } });

  const porCultura = new Map();
  const ensure = (cultura) => {
    if (!porCultura.has(cultura)) {
      porCultura.set(cultura, { tipoGrao: cultura, emEstoque: 0, totalVendido: 0, valorTotalVendas: 0 });
    }
    return porCultura.get(cultura);
  };

  for (const m of movimentacoes) {
    const entry = ensure(m.tipoGrao);
    const sinal = m.tipoMovimento === 'ENTRADA' ? 1 : -1;
    entry.emEstoque += sinal * Number(m.quantidade);
  }
  for (const v of vendas) {
    const entry = ensure(v.tipoGrao);
    entry.totalVendido += Number(v.quantidade);
    entry.valorTotalVendas += Number(v.valorTotal);
  }
  res.json([...porCultura.values()]);
});
