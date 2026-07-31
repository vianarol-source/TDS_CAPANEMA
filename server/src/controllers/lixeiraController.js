import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { controller as clienteController } from '../routes/clienteRoutes.js';
import { controller as safraController } from '../routes/safraRoutes.js';
import { controller as localController } from '../routes/localArmazenagemRoutes.js';
import * as servicoController from './servicoController.js';
import * as despesaController from './despesaController.js';
import * as recebimentoController from './recebimentoController.js';
import * as vendaGraoController from './vendaGraoController.js';
import * as manutencaoController from './manutencaoController.js';

const RESTORE_HANDLERS = {
  cliente: clienteController.restore,
  safra: safraController.restore,
  local: localController.restore,
  servico: servicoController.restore,
  despesa: despesaController.restore,
  recebimento: recebimentoController.restore,
  venda_grao: vendaGraoController.restore,
  manutencao: manutencaoController.restore,
};

export const listar = asyncHandler(async (req, res) => {
  const [clientes, safras, locais, servicos, despesas, recebimentos, vendasGrao, manutencoes] = await Promise.all([
    prisma.cliente.findMany({ where: { deletedAt: { not: null } } }),
    prisma.safra.findMany({ where: { deletedAt: { not: null } } }),
    prisma.localArmazenagem.findMany({ where: { deletedAt: { not: null } } }),
    prisma.servico.findMany({ where: { deletedAt: { not: null } }, include: { cliente: true } }),
    prisma.despesa.findMany({ where: { deletedAt: { not: null } } }),
    prisma.recebimento.findMany({ where: { deletedAt: { not: null } }, include: { cliente: true } }),
    prisma.vendaGrao.findMany({ where: { deletedAt: { not: null } } }),
    prisma.manutencao.findMany({ where: { deletedAt: { not: null } } }),
  ]);

  const items = [
    ...clientes.map((c) => ({ tipo: 'cliente', id: c.id, titulo: c.nome, deletedAt: c.deletedAt })),
    ...safras.map((s) => ({ tipo: 'safra', id: s.id, titulo: s.nome, deletedAt: s.deletedAt })),
    ...locais.map((l) => ({ tipo: 'local', id: l.id, titulo: l.nome, deletedAt: l.deletedAt })),
    ...servicos.map((s) => ({ tipo: 'servico', id: s.id, titulo: `${s.tipoColheita} - ${s.cliente?.nome ?? ''}`, deletedAt: s.deletedAt })),
    ...despesas.map((d) => ({ tipo: 'despesa', id: d.id, titulo: d.descricao, deletedAt: d.deletedAt })),
    ...recebimentos.map((r) => ({ tipo: 'recebimento', id: r.id, titulo: `Recebimento - ${r.cliente?.nome ?? ''}`, deletedAt: r.deletedAt })),
    ...vendasGrao.map((v) => ({ tipo: 'venda_grao', id: v.id, titulo: `Venda ${v.tipoGrao}`, deletedAt: v.deletedAt })),
    ...manutencoes.map((m) => ({ tipo: 'manutencao', id: m.id, titulo: `${m.tipoManutencao} - ${m.pecaServico}`, deletedAt: m.deletedAt })),
  ];

  items.sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
  res.json(items);
});

export const restaurar = asyncHandler(async (req, res) => {
  const { tipo, id } = req.params;
  const handler = RESTORE_HANDLERS[tipo];
  if (!handler) throw new HttpError(400, 'Tipo de registro inválido.');
  req.params.id = id;
  await handler(req, res);
});
