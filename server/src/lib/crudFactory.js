import { prisma } from './prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Generic CRUD controller factory for simple audited + soft-deletable entities.
 * modelName must match a Prisma model delegate (e.g. 'cliente').
 */
export function createCrudController(modelName, { schema, updateSchema, searchFields = [], include, orderBy } = {}) {
  const delegate = prisma[modelName];

  function buildWhere(query) {
    const where = { deletedAt: null };
    if (query.q && searchFields.length) {
      where.OR = searchFields.map((field) => ({
        [field]: { contains: query.q, mode: 'insensitive' },
      }));
    }
    return where;
  }

  const list = asyncHandler(async (req, res) => {
    const where = buildWhere(req.query);
    const items = await delegate.findMany({
      where,
      include,
      orderBy: orderBy || { createdAt: 'desc' },
    });
    res.json(items);
  });

  const trash = asyncHandler(async (req, res) => {
    const items = await delegate.findMany({
      where: { deletedAt: { not: null } },
      include,
      orderBy: { deletedAt: 'desc' },
    });
    res.json(items);
  });

  const getOne = asyncHandler(async (req, res) => {
    const item = await delegate.findFirst({
      where: { id: Number(req.params.id), deletedAt: null },
      include,
    });
    if (!item) throw new HttpError(404, 'Registro não encontrado.');
    res.json(item);
  });

  const create = asyncHandler(async (req, res) => {
    const data = schema.parse(req.body);
    const item = await delegate.create({
      data: { ...data, createdById: req.user.id, updatedById: req.user.id },
      include,
    });
    res.status(201).json(item);
  });

  const update = asyncHandler(async (req, res) => {
    const data = (updateSchema || schema).partial().parse(req.body);
    const existing = await delegate.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
    if (!existing) throw new HttpError(404, 'Registro não encontrado.');
    const item = await delegate.update({
      where: { id: Number(req.params.id) },
      data: { ...data, updatedById: req.user.id },
      include,
    });
    res.json(item);
  });

  const remove = asyncHandler(async (req, res) => {
    const existing = await delegate.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
    if (!existing) throw new HttpError(404, 'Registro não encontrado.');
    await delegate.update({
      where: { id: Number(req.params.id) },
      data: { deletedAt: new Date(), updatedById: req.user.id },
    });
    res.status(204).end();
  });

  const restore = asyncHandler(async (req, res) => {
    const existing = await delegate.findFirst({ where: { id: Number(req.params.id), deletedAt: { not: null } } });
    if (!existing) throw new HttpError(404, 'Registro não encontrado na lixeira.');
    const item = await delegate.update({
      where: { id: Number(req.params.id) },
      data: { deletedAt: null, updatedById: req.user.id },
    });
    res.json(item);
  });

  return { list, trash, getOne, create, update, remove, restore };
}
