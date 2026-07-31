import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { servicoSchema } from '../validators/servicoSchema.js';

const include = { cliente: true, safra: true };

function computeValorTotal(data) {
  if (data.valorTotal !== undefined && data.valorTotal !== null) return data.valorTotal;
  return String(Number(data.alqueiresColhidos) * Number(data.valorPorAlqueire));
}

export const list = asyncHandler(async (req, res) => {
  const { clienteId, safraId, tipoColheita, situacaoRecebimento, q } = req.query;
  const where = { deletedAt: null };
  if (clienteId) where.clienteId = Number(clienteId);
  if (safraId) where.safraId = Number(safraId);
  if (tipoColheita) where.tipoColheita = tipoColheita;
  if (situacaoRecebimento) where.situacaoRecebimento = situacaoRecebimento;
  if (q) {
    where.OR = [
      { propriedadeLocal: { contains: q, mode: 'insensitive' } },
      { cidadeComunidade: { contains: q, mode: 'insensitive' } },
      { cliente: { nome: { contains: q, mode: 'insensitive' } } },
    ];
  }
  const items = await prisma.servico.findMany({ where, include, orderBy: { dataInicio: 'desc' } });
  res.json(items);
});

export const trash = asyncHandler(async (req, res) => {
  const items = await prisma.servico.findMany({
    where: { deletedAt: { not: null } }, include, orderBy: { deletedAt: 'desc' },
  });
  res.json(items);
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await prisma.servico.findFirst({ where: { id: Number(req.params.id), deletedAt: null }, include });
  if (!item) throw new HttpError(404, 'Serviço não encontrado.');
  res.json(item);
});

export const create = asyncHandler(async (req, res) => {
  const data = servicoSchema.parse(req.body);
  const valorTotal = computeValorTotal(data);
  const item = await prisma.servico.create({
    data: { ...data, valorTotal, createdById: req.user.id, updatedById: req.user.id },
    include,
  });
  res.status(201).json(item);
});

export const update = asyncHandler(async (req, res) => {
  const data = servicoSchema.partial().parse(req.body);
  const existing = await prisma.servico.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Serviço não encontrado.');

  let valorTotal = data.valorTotal;
  if (valorTotal === undefined && (data.alqueiresColhidos !== undefined || data.valorPorAlqueire !== undefined)) {
    const alqueires = data.alqueiresColhidos ?? existing.alqueiresColhidos;
    const valorPorAlqueire = data.valorPorAlqueire ?? existing.valorPorAlqueire;
    valorTotal = String(Number(alqueires) * Number(valorPorAlqueire));
  }

  const item = await prisma.servico.update({
    where: { id: Number(req.params.id) },
    data: { ...data, ...(valorTotal !== undefined ? { valorTotal } : {}), updatedById: req.user.id },
    include,
  });
  res.json(item);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.servico.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Serviço não encontrado.');
  await prisma.servico.update({
    where: { id: Number(req.params.id) },
    data: { deletedAt: new Date(), updatedById: req.user.id },
  });
  res.status(204).end();
});

export const restore = asyncHandler(async (req, res) => {
  const existing = await prisma.servico.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
  if (!existing) throw new HttpError(404, 'Serviço não encontrado na lixeira.');
  const item = await prisma.servico.update({
    where: { id: Number(req.params.id) },
    data: { deletedAt: null, updatedById: req.user.id },
  });
  res.json(item);
});
