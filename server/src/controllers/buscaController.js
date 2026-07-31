import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const busca = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return res.json([]);
  const termo = q.trim();

  const [clientes, despesas, servicos, recebimentos, manutencoes] = await Promise.all([
    prisma.cliente.findMany({
      where: {
        deletedAt: null,
        OR: [
          { nome: { contains: termo, mode: 'insensitive' } },
          { cpfCnpj: { contains: termo, mode: 'insensitive' } },
          { propriedadeLocalidade: { contains: termo, mode: 'insensitive' } },
        ],
      },
      take: 20,
    }),
    prisma.despesa.findMany({
      where: {
        deletedAt: null,
        OR: [
          { descricao: { contains: termo, mode: 'insensitive' } },
          { fornecedor: { contains: termo, mode: 'insensitive' } },
          { notaFiscal: { contains: termo, mode: 'insensitive' } },
        ],
      },
      take: 20,
    }),
    prisma.servico.findMany({
      where: {
        deletedAt: null,
        OR: [
          { propriedadeLocal: { contains: termo, mode: 'insensitive' } },
          { cidadeComunidade: { contains: termo, mode: 'insensitive' } },
          { cliente: { nome: { contains: termo, mode: 'insensitive' } } },
        ],
      },
      include: { cliente: true },
      take: 20,
    }),
    prisma.recebimento.findMany({
      where: {
        deletedAt: null,
        OR: [
          { observacoes: { contains: termo, mode: 'insensitive' } },
          { cliente: { nome: { contains: termo, mode: 'insensitive' } } },
        ],
      },
      include: { cliente: true },
      take: 20,
    }),
    prisma.manutencao.findMany({
      where: {
        deletedAt: null,
        OR: [
          { tipoManutencao: { contains: termo, mode: 'insensitive' } },
          { pecaServico: { contains: termo, mode: 'insensitive' } },
          { fornecedor: { contains: termo, mode: 'insensitive' } },
        ],
      },
      take: 20,
    }),
  ]);

  const resultados = [
    ...clientes.map((c) => ({ tipo: 'cliente', id: c.id, titulo: c.nome, subtitulo: c.propriedadeLocalidade })),
    ...despesas.map((d) => ({ tipo: 'despesa', id: d.id, titulo: d.descricao, subtitulo: d.fornecedor, valor: d.valorTotal, data: d.dataCompra, situacao: d.situacao })),
    ...servicos.map((s) => ({ tipo: 'servico', id: s.id, titulo: `${s.tipoColheita} - ${s.cliente?.nome ?? ''}`, subtitulo: s.propriedadeLocal, valor: s.valorTotal, data: s.dataInicio, situacao: s.situacaoRecebimento })),
    ...recebimentos.map((r) => ({ tipo: 'recebimento', id: r.id, titulo: `Recebimento - ${r.cliente?.nome ?? ''}`, valor: r.valorRecebido, data: r.data, situacao: r.situacao })),
    ...manutencoes.map((m) => ({ tipo: 'manutencao', id: m.id, titulo: `${m.tipoManutencao} - ${m.pecaServico}`, subtitulo: m.fornecedor, valor: m.valor, data: m.data })),
  ];

  res.json(resultados);
});
