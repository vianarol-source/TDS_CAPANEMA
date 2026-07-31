import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { vendaGraoSchema } from '../validators/vendaGraoSchema.js';

const include = { local: true, safra: true };

function computeValorTotal(data) {
  if (data.valorTotal !== undefined && data.valorTotal !== null) return data.valorTotal;
  return String(Number(data.quantidade) * Number(data.valorPorUnidade));
}

async function syncMovimentacao(tx, venda, userId) {
  await tx.movimentacaoEstoque.deleteMany({ where: { referenciaTipo: 'VENDA', referenciaId: venda.id } });
  await tx.movimentacaoEstoque.create({
    data: {
      localId: venda.localId,
      tipoGrao: venda.tipoGrao,
      quantidade: venda.quantidade,
      tipoMovimento: 'SAIDA',
      referenciaTipo: 'VENDA',
      referenciaId: venda.id,
      data: venda.data,
      createdById: userId,
    },
  });
}

export const list = asyncHandler(async (req, res) => {
  const { localId, tipoGrao, safraId } = req.query;
  const where = { deletedAt: null };
  if (localId) where.localId = Number(localId);
  if (tipoGrao) where.tipoGrao = tipoGrao;
  if (safraId) where.safraId = Number(safraId);
  const items = await prisma.vendaGrao.findMany({ where, include, orderBy: { data: 'desc' } });
  res.json(items);
});

export const trash = asyncHandler(async (req, res) => {
  const items = await prisma.vendaGrao.findMany({ where: { deletedAt: { not: null } }, include, orderBy: { deletedAt: 'desc' } });
  res.json(items);
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await prisma.vendaGrao.findFirst({ where: { id: Number(req.params.id), deletedAt: null }, include });
  if (!item) throw new HttpError(404, 'Venda não encontrada.');
  res.json(item);
});

export const create = asyncHandler(async (req, res) => {
  const data = vendaGraoSchema.parse(req.body);
  const valorTotal = computeValorTotal(data);
  const item = await prisma.$transaction(async (tx) => {
    const created = await tx.vendaGrao.create({
      data: { ...data, valorTotal, createdById: req.user.id, updatedById: req.user.id },
    });
    await syncMovimentacao(tx, created, req.user.id);
    return tx.vendaGrao.findUnique({ where: { id: created.id }, include });
  });
  res.status(201).json(item);
});

export const update = asyncHandler(async (req, res) => {
  const data = vendaGraoSchema.partial().parse(req.body);
  const existing = await prisma.vendaGrao.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Venda não encontrada.');

  let valorTotal = data.valorTotal;
  if (valorTotal === undefined && (data.quantidade !== undefined || data.valorPorUnidade !== undefined)) {
    const quantidade = data.quantidade ?? existing.quantidade;
    const valorPorUnidade = data.valorPorUnidade ?? existing.valorPorUnidade;
    valorTotal = String(Number(quantidade) * Number(valorPorUnidade));
  }

  const item = await prisma.$transaction(async (tx) => {
    const updated = await tx.vendaGrao.update({
      where: { id: Number(req.params.id) },
      data: { ...data, ...(valorTotal !== undefined ? { valorTotal } : {}), updatedById: req.user.id },
    });
    await syncMovimentacao(tx, updated, req.user.id);
    return tx.vendaGrao.findUnique({ where: { id: updated.id }, include });
  });
  res.json(item);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.vendaGrao.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Venda não encontrada.');
  await prisma.$transaction(async (tx) => {
    await tx.vendaGrao.update({ where: { id: Number(req.params.id) }, data: { deletedAt: new Date(), updatedById: req.user.id } });
    await tx.movimentacaoEstoque.deleteMany({ where: { referenciaTipo: 'VENDA', referenciaId: existing.id } });
  });
  res.status(204).end();
});

export const restore = asyncHandler(async (req, res) => {
  const existing = await prisma.vendaGrao.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
  if (!existing) throw new HttpError(404, 'Venda não encontrada na lixeira.');
  const item = await prisma.$transaction(async (tx) => {
    const restored = await tx.vendaGrao.update({ where: { id: Number(req.params.id) }, data: { deletedAt: null, updatedById: req.user.id } });
    await syncMovimentacao(tx, restored, req.user.id);
    return tx.vendaGrao.findUnique({ where: { id: restored.id }, include });
  });
  res.json(item);
});
