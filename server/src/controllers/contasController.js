import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const DIA_MS = 24 * 60 * 60 * 1000;
const VENCE_EM_BREVE_DIAS = 7;

function classificarPrazo(referenceDate, situacaoVencida) {
  if (!referenceDate) return { destaque: 'a_vencer', diasEmAtraso: 0 };
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const ref = new Date(referenceDate);
  ref.setHours(0, 0, 0, 0);
  const diffDias = Math.round((hoje - ref) / DIA_MS);
  if (situacaoVencida || diffDias > 0) {
    return { destaque: 'vencido', diasEmAtraso: Math.max(diffDias, 0) };
  }
  if (diffDias >= -VENCE_EM_BREVE_DIAS) {
    return { destaque: 'vence_em_breve', diasEmAtraso: 0 };
  }
  return { destaque: 'a_vencer', diasEmAtraso: 0 };
}

export const contasAPagar = asyncHandler(async (req, res) => {
  const { safraId, categoria } = req.query;
  const where = {
    deletedAt: null,
    situacao: { in: ['PENDENTE', 'PARCIALMENTE_PAGA', 'VENCIDA'] },
  };
  if (safraId) where.safraId = Number(safraId);
  if (categoria) where.categoria = categoria;

  const despesas = await prisma.despesa.findMany({ where, include: { safra: true }, orderBy: { vencimento: 'asc' } });

  const items = despesas.map((d) => {
    const referenceDate = d.vencimento || d.dataCompra;
    const { destaque, diasEmAtraso } = classificarPrazo(referenceDate, d.situacao === 'VENCIDA');
    return {
      id: d.id,
      fornecedor: d.fornecedor,
      descricao: d.descricao,
      categoria: d.categoria,
      tipoCulturaServico: d.tipoCulturaServico,
      valorTotal: d.valorTotal,
      vencimento: d.vencimento,
      formaPagamento: d.formaPagamento,
      situacao: d.situacao,
      quantidadeParcelas: d.quantidadeParcelas,
      parcelasPagas: d.parcelasPagas,
      safra: d.safra,
      destaque,
      diasEmAtraso,
    };
  });
  res.json(items);
});

export const contasAReceber = asyncHandler(async (req, res) => {
  const { safraId, clienteId, tipoColheita } = req.query;
  const where = {
    deletedAt: null,
    situacaoRecebimento: { in: ['PENDENTE', 'PARCIAL', 'VENCIDO'] },
  };
  if (safraId) where.safraId = Number(safraId);
  if (clienteId) where.clienteId = Number(clienteId);
  if (tipoColheita) where.tipoColheita = tipoColheita;

  const servicos = await prisma.servico.findMany({
    where,
    include: { cliente: true, safra: true, recebimentos: { where: { deletedAt: null } } },
    orderBy: { dataPrevistaRecebimento: 'asc' },
  });

  const items = servicos.map((s) => {
    const valorRecebido = s.recebimentos.reduce((sum, r) => sum + Number(r.valorRecebido), 0);
    const valorPendente = Number(s.valorTotal) - valorRecebido;
    const { destaque, diasEmAtraso } = classificarPrazo(s.dataPrevistaRecebimento, s.situacaoRecebimento === 'VENCIDO');
    return {
      id: s.id,
      cliente: s.cliente,
      tipoColheita: s.tipoColheita,
      dataInicio: s.dataInicio,
      dataTermino: s.dataTermino,
      alqueiresColhidos: s.alqueiresColhidos,
      valorTotal: s.valorTotal,
      valorRecebido,
      valorPendente,
      dataPrevistaRecebimento: s.dataPrevistaRecebimento,
      situacaoRecebimento: s.situacaoRecebimento,
      safra: s.safra,
      destaque,
      diasEmAtraso,
    };
  });
  res.json(items);
});
