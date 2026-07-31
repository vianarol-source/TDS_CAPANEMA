import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recebimentoSchema, recebimentoUpdateSchema } from '../validators/recebimentoSchema.js';

const include = { cliente: true, servico: true, safra: true, local: true };

async function syncServicoSituacao(tx, servicoId, userId) {
  if (!servicoId) return;
  const servico = await tx.servico.findFirst({ where: { id: servicoId, deletedAt: null } });
  if (!servico || servico.situacaoRecebimento === 'CANCELADO') return;

  const recebimentos = await tx.recebimento.findMany({ where: { servicoId, deletedAt: null } });
  const totalRecebido = recebimentos.reduce((s, r) => s + Number(r.valorRecebido), 0);

  let novaSituacao = 'PENDENTE';
  if (totalRecebido >= Number(servico.valorTotal) && totalRecebido > 0) novaSituacao = 'RECEBIDO';
  else if (totalRecebido > 0) novaSituacao = 'PARCIAL';

  if (novaSituacao !== servico.situacaoRecebimento) {
    await tx.servico.update({ where: { id: servicoId }, data: { situacaoRecebimento: novaSituacao, updatedById: userId } });
  }
}

async function syncEstoqueMovimentacao(tx, recebimento, userId) {
  await tx.movimentacaoEstoque.deleteMany({
    where: { referenciaTipo: 'RECEBIMENTO', referenciaId: recebimento.id },
  });
  const isGrao = recebimento.formaRecebimento === 'GRAO' || recebimento.formaRecebimento === 'MISTO';
  if (isGrao && recebimento.localId && recebimento.culturaGrao && recebimento.quantidadeGrao) {
    await tx.movimentacaoEstoque.create({
      data: {
        localId: recebimento.localId,
        tipoGrao: recebimento.culturaGrao,
        quantidade: recebimento.quantidadeGrao,
        tipoMovimento: 'ENTRADA',
        referenciaTipo: 'RECEBIMENTO',
        referenciaId: recebimento.id,
        data: recebimento.dataRecebimentoGrao || recebimento.data,
        createdById: userId,
      },
    });
  }
}

function buildWhere(query) {
  const where = { deletedAt: null };
  const { clienteId, safraId, situacao, formaRecebimento, q } = query;
  if (clienteId) where.clienteId = Number(clienteId);
  if (safraId) where.safraId = Number(safraId);
  if (situacao) where.situacao = situacao;
  if (formaRecebimento) where.formaRecebimento = formaRecebimento;
  if (q) {
    where.OR = [
      { observacoes: { contains: q, mode: 'insensitive' } },
      { cliente: { nome: { contains: q, mode: 'insensitive' } } },
    ];
  }
  return where;
}

export const list = asyncHandler(async (req, res) => {
  const items = await prisma.recebimento.findMany({ where: buildWhere(req.query), include, orderBy: { data: 'desc' } });
  res.json(items);
});

export const trash = asyncHandler(async (req, res) => {
  const items = await prisma.recebimento.findMany({
    where: { deletedAt: { not: null } }, include, orderBy: { deletedAt: 'desc' },
  });
  res.json(items);
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await prisma.recebimento.findFirst({ where: { id: Number(req.params.id), deletedAt: null }, include });
  if (!item) throw new HttpError(404, 'Recebimento não encontrado.');
  res.json(item);
});

export const create = asyncHandler(async (req, res) => {
  const data = recebimentoSchema.parse(req.body);
  const item = await prisma.$transaction(async (tx) => {
    const created = await tx.recebimento.create({
      data: { ...data, createdById: req.user.id, updatedById: req.user.id },
    });
    await syncEstoqueMovimentacao(tx, created, req.user.id);
    await syncServicoSituacao(tx, created.servicoId, req.user.id);
    return tx.recebimento.findUnique({ where: { id: created.id }, include });
  });
  res.status(201).json(item);
});

export const update = asyncHandler(async (req, res) => {
  const data = recebimentoUpdateSchema.parse(req.body);
  const existing = await prisma.recebimento.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Recebimento não encontrado.');

  const item = await prisma.$transaction(async (tx) => {
    const updated = await tx.recebimento.update({
      where: { id: Number(req.params.id) },
      data: { ...data, updatedById: req.user.id },
    });
    await syncEstoqueMovimentacao(tx, updated, req.user.id);
    await syncServicoSituacao(tx, existing.servicoId, req.user.id);
    if (updated.servicoId !== existing.servicoId) await syncServicoSituacao(tx, updated.servicoId, req.user.id);
    return tx.recebimento.findUnique({ where: { id: updated.id }, include });
  });
  res.json(item);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.recebimento.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Recebimento não encontrado.');
  await prisma.$transaction(async (tx) => {
    await tx.recebimento.update({
      where: { id: Number(req.params.id) },
      data: { deletedAt: new Date(), updatedById: req.user.id },
    });
    await tx.movimentacaoEstoque.deleteMany({ where: { referenciaTipo: 'RECEBIMENTO', referenciaId: existing.id } });
    await syncServicoSituacao(tx, existing.servicoId, req.user.id);
  });
  res.status(204).end();
});

export const restore = asyncHandler(async (req, res) => {
  const existing = await prisma.recebimento.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
  if (!existing) throw new HttpError(404, 'Recebimento não encontrado na lixeira.');
  const item = await prisma.$transaction(async (tx) => {
    const restored = await tx.recebimento.update({
      where: { id: Number(req.params.id) },
      data: { deletedAt: null, updatedById: req.user.id },
    });
    await syncEstoqueMovimentacao(tx, restored, req.user.id);
    await syncServicoSituacao(tx, restored.servicoId, req.user.id);
    return tx.recebimento.findUnique({ where: { id: restored.id }, include });
  });
  res.json(item);
});
