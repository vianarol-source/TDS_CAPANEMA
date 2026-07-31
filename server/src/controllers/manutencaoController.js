import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { manutencaoSchema } from '../validators/manutencaoSchema.js';

const include = { despesa: { include: { safra: true } } };

export const list = asyncHandler(async (req, res) => {
  const items = await prisma.manutencao.findMany({ where: { deletedAt: null }, include, orderBy: { data: 'desc' } });
  res.json(items);
});

export const trash = asyncHandler(async (req, res) => {
  const items = await prisma.manutencao.findMany({ where: { deletedAt: { not: null } }, include, orderBy: { deletedAt: 'desc' } });
  res.json(items);
});

export const getOne = asyncHandler(async (req, res) => {
  const item = await prisma.manutencao.findFirst({ where: { id: Number(req.params.id), deletedAt: null }, include });
  if (!item) throw new HttpError(404, 'Manutenção não encontrada.');
  res.json(item);
});

export const create = asyncHandler(async (req, res) => {
  const data = manutencaoSchema.parse(req.body);
  const item = await prisma.$transaction(async (tx) => {
    const despesa = await tx.despesa.create({
      data: {
        dataCompra: data.data,
        dataPagamento: data.situacao === 'PAGA' ? data.data : null,
        descricao: `Manutenção: ${data.tipoManutencao} - ${data.pecaServico}`,
        fornecedor: data.fornecedor,
        notaFiscal: data.notaFiscal,
        valorTotal: data.valor,
        formaPagamento: data.formaPagamento,
        situacao: data.situacao || 'PENDENTE',
        categoria: 'MANUTENCAO',
        tipoCulturaServico: 'MANUTENCAO',
        observacoes: data.observacoes,
        safraId: data.safraId,
        createdById: req.user.id,
        updatedById: req.user.id,
      },
    });
    const manutencao = await tx.manutencao.create({
      data: {
        data: data.data,
        tipoManutencao: data.tipoManutencao,
        pecaServico: data.pecaServico,
        fornecedor: data.fornecedor,
        notaFiscal: data.notaFiscal,
        valor: data.valor,
        observacoes: data.observacoes,
        despesaId: despesa.id,
        createdById: req.user.id,
        updatedById: req.user.id,
      },
    });
    return tx.manutencao.findUnique({ where: { id: manutencao.id }, include });
  });
  res.status(201).json(item);
});

export const update = asyncHandler(async (req, res) => {
  const data = manutencaoSchema.partial().parse(req.body);
  const existing = await prisma.manutencao.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Manutenção não encontrada.');

  const item = await prisma.$transaction(async (tx) => {
    await tx.despesa.update({
      where: { id: existing.despesaId },
      data: {
        ...(data.data ? { dataCompra: data.data } : {}),
        ...(data.tipoManutencao || data.pecaServico
          ? { descricao: `Manutenção: ${data.tipoManutencao ?? existing.tipoManutencao} - ${data.pecaServico ?? existing.pecaServico}` }
          : {}),
        ...(data.fornecedor !== undefined ? { fornecedor: data.fornecedor } : {}),
        ...(data.notaFiscal !== undefined ? { notaFiscal: data.notaFiscal } : {}),
        ...(data.valor !== undefined ? { valorTotal: data.valor } : {}),
        ...(data.formaPagamento ? { formaPagamento: data.formaPagamento } : {}),
        ...(data.situacao ? { situacao: data.situacao } : {}),
        ...(data.observacoes !== undefined ? { observacoes: data.observacoes } : {}),
        ...(data.safraId !== undefined ? { safraId: data.safraId } : {}),
        updatedById: req.user.id,
      },
    });
    const manutencao = await tx.manutencao.update({
      where: { id: Number(req.params.id) },
      data: { ...data, updatedById: req.user.id },
    });
    return tx.manutencao.findUnique({ where: { id: manutencao.id }, include });
  });
  res.json(item);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.manutencao.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Manutenção não encontrada.');
  await prisma.$transaction(async (tx) => {
    await tx.manutencao.update({ where: { id: existing.id }, data: { deletedAt: new Date(), updatedById: req.user.id } });
    await tx.despesa.update({ where: { id: existing.despesaId }, data: { deletedAt: new Date(), updatedById: req.user.id } });
  });
  res.status(204).end();
});

export const restore = asyncHandler(async (req, res) => {
  const existing = await prisma.manutencao.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
  if (!existing) throw new HttpError(404, 'Manutenção não encontrada na lixeira.');
  const item = await prisma.$transaction(async (tx) => {
    await tx.despesa.update({ where: { id: existing.despesaId }, data: { deletedAt: null, updatedById: req.user.id } });
    const manutencao = await tx.manutencao.update({ where: { id: existing.id }, data: { deletedAt: null, updatedById: req.user.id } });
    return tx.manutencao.findUnique({ where: { id: manutencao.id }, include });
  });
  res.json(item);
});
