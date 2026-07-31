import path from 'node:path';
import fs from 'node:fs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ENTIDADE_DOCUMENTO, TIPO_DOCUMENTO } from '../lib/enums.js';
import { uploadDir } from '../middleware/upload.js';

const metaSchema = z.object({
  entidadeTipo: z.enum(ENTIDADE_DOCUMENTO),
  entidadeId: z.coerce.number().int(),
  tipoDocumento: z.enum(TIPO_DOCUMENTO),
});

export const list = asyncHandler(async (req, res) => {
  const { entidadeTipo, entidadeId } = req.query;
  const where = { deletedAt: null };
  if (entidadeTipo) where.entidadeTipo = entidadeTipo;
  if (entidadeId) where.entidadeId = Number(entidadeId);
  const items = await prisma.documento.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

export const create = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Nenhum arquivo enviado.');
  const meta = metaSchema.parse(req.body);
  const item = await prisma.documento.create({
    data: {
      ...meta,
      nomeArquivo: req.file.originalname,
      caminhoArquivo: req.file.filename,
      mimeType: req.file.mimetype,
      tamanho: req.file.size,
      createdById: req.user.id,
    },
  });
  res.status(201).json(item);
});

export const getFile = asyncHandler(async (req, res) => {
  const documento = await prisma.documento.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!documento) throw new HttpError(404, 'Documento não encontrado.');
  const filePath = path.join(uploadDir, path.basename(documento.caminhoArquivo));
  if (!fs.existsSync(filePath)) throw new HttpError(404, 'Arquivo não encontrado.');
  res.setHeader('Content-Type', documento.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename="${documento.nomeArquivo}"`);
  res.sendFile(filePath);
});

export const remove = asyncHandler(async (req, res) => {
  const existing = await prisma.documento.findFirst({ where: { id: Number(req.params.id), deletedAt: null } });
  if (!existing) throw new HttpError(404, 'Documento não encontrado.');
  await prisma.documento.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });
  res.status(204).end();
});
