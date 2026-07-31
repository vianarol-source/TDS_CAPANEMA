import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const safraResumo = asyncHandler(async (req, res) => {
  const safraId = Number(req.params.id);
  const safra = await prisma.safra.findFirst({ where: { id: safraId, deletedAt: null } });
  if (!safra) throw new HttpError(404, 'Safra não encontrada.');

  const [servicos, recebimentos, despesas, vendasGrao] = await Promise.all([
    prisma.servico.findMany({ where: { safraId, deletedAt: null } }),
    prisma.recebimento.findMany({ where: { safraId, deletedAt: null } }),
    prisma.despesa.findMany({ where: { safraId, deletedAt: null } }),
    prisma.vendaGrao.findMany({ where: { safraId, deletedAt: null } }),
  ]);

  const alqueiresTotais = servicos.reduce((s, v) => s + Number(v.alqueiresColhidos), 0);
  const faturado = servicos.reduce((s, v) => s + Number(v.valorTotal), 0);
  const recebido = recebimentos.reduce((s, v) => s + Number(v.valorRecebido), 0);
  const receitaVendasGrao = vendasGrao.reduce((s, v) => s + Number(v.valorTotal), 0);
  const totalDespesas = despesas.reduce((s, v) => s + Number(v.valorTotal), 0);
  const aReceber = faturado - recebido;
  const resultadoLiquido = recebido + receitaVendasGrao - totalDespesas;

  res.json({
    safra,
    alqueiresTotais,
    faturado,
    recebido,
    receitaVendasGrao,
    aReceber,
    despesas: totalDespesas,
    resultadoLiquido,
    quantidadeServicos: servicos.length,
  });
});
