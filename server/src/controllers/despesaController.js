import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { despesaSchema } from '../validators/despesaSchema.js';

const include = { safra: true, manutencao: true };

function buildWhere(query) {
  const where = { deletedAt: null };
  const { categoria, situacao, safraId, tipoCulturaServico, dataInicio, dataFim, q } = query;
  if (categoria) where.categoria = categoria;
  if (situacao) where.situacao = situacao;
  if (safraId) where.safraId = Number(safraId);
  if (tipoCulturaServico) where.tipoCulturaServico = tipoCulturaServico;
  if (dataInicio || dataFim) {
    where.dataCompra = {};
    if (dataInicio) where.dataCompra.gte = new Date(dataInicio);
    if (dataFim) where.dataCompra.lte = new Date(dataFim);
  }
  if (q) {
    where.OR = [
      { descricao: { contains: q, mode: 'insensitive' } },
      { fornecedor: { contains: q, mode: 'insensitive' } },
      { notaFiscal: { contains: q, mode: 'insensitive' } },
    ];
  }
  return where;
}

export const list = asyncHandler(async (req, res) => {
  const items = await prisma.despesa.findMany({
    where: buildWhere(req.query), include, orderBy: { dataCompra: 'desc' },
  });
  res.json(items);
});

export const trash = asyncHandler(async (req, res) => {
  const items = await prisma.despesa.findMany({
    where: { deletedAt: { not: null } }, include, orderBy: { deletedAt: 'desc' },
  });
  res.json(items);
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await prisma.despesa.findFirst({ where: { id: Number(req.params.id), deletedAt: null }, include });
  if (!item) throw new HttpError(404, 'Despesa não encontrada.');
  res.json(item);
});

export const create = asyncHandler(async (req, res) => {
  const data = despesaSchema.parse(req.body);
  const item = await prisma.despesa.create({
    data: { ...data, createdById: req.user.id, updatedById: req.user.id },
    include,
  });
  res.status(201).json(item);
});

export const update = asyncHandler(async (req, res) => {
  const data = despesaSchema.partial().parse(req.body);
  const existing = await prisma.despesa.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Despesa não encontrada.');
  const item = await prisma.despesa.update({
    where: { id: Number(req.params.id) },
    data: { ...data, updatedById: req.user.id },
    include,
  });
  res.json(item);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.despesa.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Despesa não encontrada.');
  await prisma.despesa.update({
    where: { id: Number(req.params.id) },
    data: { deletedAt: new Date(), updatedById: req.user.id },
  });
  res.status(204).end();
});

export const restore = asyncHandler(async (req, res) => {
  const existing = await prisma.despesa.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
  if (!existing) throw new HttpError(404, 'Despesa não encontrada na lixeira.');
  const item = await prisma.despesa.update({
    where: { id: Number(req.params.id) },
    data: { deletedAt: null, updatedById: req.user.id },
  });
  res.json(item);
});
