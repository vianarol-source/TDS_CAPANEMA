import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

function itensDeVenda(vendaId) {
  return db
    .prepare(
      `SELECT ie.*, te.nome AS tipo_nome, te.qtd_ovos
       FROM itens_entrega ie
       JOIN tipos_embalagem te ON te.id = ie.tipo_embalagem_id
       WHERE ie.venda_id = ?
       ORDER BY ie.id`
    )
    .all(vendaId);
}

function paraVendaPublica(v, itens = []) {
  return {
    id: v.id,
    cliente: v.cliente,
    clienteId: v.cliente_id,
    produto: v.produto,
    descricaoProduto: v.descricao_produto,
    quantidade: v.quantidade,
    valorUnitario: v.valor_unitario,
    valorTotal: v.valor_total,
    data: v.data,
    formaPagamento: v.forma_pagamento,
    statusPagamento: v.status_pagamento,
    dataVencimento: v.data_vencimento,
    statusEntrega: v.status_entrega,
    observacoes: v.observacoes,
    registradoPor: v.usuario_nome,
    itens: itens.map((i) => ({
      id: i.id,
      tipoEmbalagemId: i.tipo_embalagem_id,
      tipoNome: i.tipo_nome,
      qtdOvos: i.qtd_ovos,
      quantidade: i.quantidade,
      valorTabela: i.valor_tabela,
      descontoValor: i.desconto_valor,
      valorUnitarioFinal: i.valor_unitario_final,
      motivoDesconto: i.motivo_desconto,
    })),
  };
}

router.get('/', (req, res) => {
  const linhas = db.prepare('SELECT * FROM vendas ORDER BY data DESC, id DESC').all();
  res.json(linhas.map((v) => paraVendaPublica(v, itensDeVenda(v.id))));
});

router.post('/', (req, res) => {
  const v = req.body;
  const itens = Array.isArray(v.itens) ? v.itens.filter((i) => Number(i.quantidade) > 0) : [];
  const usaItens = itens.length > 0;

  if (!v.data || !v.formaPagamento) {
    return res.status(400).json({ erro: 'Data e forma de pagamento são obrigatórios.' });
  }
  if (!usaItens && !v.produto) {
    return res.status(400).json({ erro: 'Informe o produto ou pelo menos um item de cartela.' });
  }

  // Valida e prepara itens
  let itensProcessados = [];
  let valorTotal = Number(v.valorTotal) || 0;

  if (usaItens) {
    for (const item of itens) {
      const tipo = db.prepare('SELECT * FROM tipos_embalagem WHERE id = ?').get(item.tipoEmbalagemId);
      if (!tipo) return res.status(400).json({ erro: `Tipo de embalagem ${item.tipoEmbalagemId} não encontrado.` });
      const qtd = Number(item.quantidade);
      const desconto = Number(item.descontoValor) || 0;
      const finalUnit = tipo.valor_padrao - desconto;
      itensProcessados.push({
        tipo_embalagem_id: tipo.id,
        quantidade: qtd,
        valor_tabela: tipo.valor_padrao,
        desconto_valor: desconto,
        valor_unitario_final: finalUnit,
        motivo_desconto: item.motivoDesconto || '',
        subtotal: finalUnit * qtd,
      });
    }
    valorTotal = itensProcessados.reduce((s, i) => s + i.subtotal, 0);
  }

  const qtdTotal = usaItens
    ? itensProcessados.reduce((s, i) => s + i.quantidade, 0)
    : Number(v.quantidade) || 0;

  const nova = db.transaction(() => {
    const r = db
      .prepare(
        `INSERT INTO vendas
           (cliente, cliente_id, produto, descricao_produto, quantidade, valor_unitario,
            valor_total, data, forma_pagamento, status_pagamento, data_vencimento,
            status_entrega, observacoes, usuario_nome)
         VALUES
           (@cliente, @clienteId, @produto, @descricaoProduto, @quantidade, @valorUnitario,
            @valorTotal, @data, @formaPagamento, @statusPagamento, @dataVencimento,
            @statusEntrega, @observacoes, @usuarioNome)`
      )
      .run({
        cliente: v.cliente?.trim() || 'Não informado',
        clienteId: v.clienteId || null,
        produto: usaItens ? 'ovos' : v.produto,
        descricaoProduto: v.descricaoProduto || '',
        quantidade: qtdTotal,
        valorUnitario: usaItens ? 0 : Number(v.valorUnitario) || 0,
        valorTotal,
        data: v.data,
        formaPagamento: v.formaPagamento,
        statusPagamento: v.statusPagamento ?? (v.formaPagamento === 'avista' ? 'pago' : 'pendente'),
        dataVencimento: v.dataVencimento || null,
        statusEntrega: v.statusEntrega ?? 'entregue',
        observacoes: v.observacoes?.trim() || '',
        usuarioNome: req.usuario.nome,
      });

    const vendaId = r.lastInsertRowid;

    if (itensProcessados.length > 0) {
      const ins = db.prepare(
        `INSERT INTO itens_entrega
           (venda_id, tipo_embalagem_id, quantidade, valor_tabela, desconto_valor,
            valor_unitario_final, motivo_desconto)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      for (const i of itensProcessados) {
        ins.run(vendaId, i.tipo_embalagem_id, i.quantidade, i.valor_tabela,
          i.desconto_valor, i.valor_unitario_final, i.motivo_desconto);
      }
    }

    return db.prepare('SELECT * FROM vendas WHERE id = ?').get(vendaId);
  })();

  res.status(201).json(paraVendaPublica(nova, itensDeVenda(nova.id)));
});

router.patch('/:id', (req, res) => {
  const existente = db.prepare('SELECT * FROM vendas WHERE id = ?').get(req.params.id);
  if (!existente) return res.status(404).json({ erro: 'Venda não encontrada.' });

  db.prepare(
    'UPDATE vendas SET status_pagamento = ?, status_entrega = ? WHERE id = ?'
  ).run(
    req.body.statusPagamento ?? existente.status_pagamento,
    req.body.statusEntrega ?? existente.status_entrega,
    existente.id
  );

  const atualizada = db.prepare('SELECT * FROM vendas WHERE id = ?').get(existente.id);
  res.json(paraVendaPublica(atualizada, itensDeVenda(atualizada.id)));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM vendas WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

export default router;
