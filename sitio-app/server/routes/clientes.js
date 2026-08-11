import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

function normalizarFone(tel) {
  return (tel || '').replace(/\D/g, '');
}

function comStats(id) {
  return db.prepare(`
    SELECT c.*,
      COUNT(v.id)                                                              AS total_vendas,
      COALESCE(SUM(CASE WHEN v.status_pagamento = 'pendente'
                        THEN v.valor_total ELSE 0 END), 0)                    AS valor_em_aberto,
      COALESCE(SUM(v.valor_total), 0)                                          AS valor_total_compras
    FROM clientes c
    LEFT JOIN vendas v ON v.cliente_id = c.id
    WHERE c.id = ?
    GROUP BY c.id
  `).get(id);
}

router.get('/', (req, res) => {
  const rows = db.prepare(`
    SELECT c.*,
      COUNT(v.id)                                                              AS total_vendas,
      COALESCE(SUM(CASE WHEN v.status_pagamento = 'pendente'
                        THEN v.valor_total ELSE 0 END), 0)                    AS valor_em_aberto,
      COALESCE(SUM(v.valor_total), 0)                                          AS valor_total_compras
    FROM clientes c
    LEFT JOIN vendas v ON v.cliente_id = c.id
    GROUP BY c.id
    ORDER BY c.nome COLLATE NOCASE
  `).all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const nome = req.body.nome?.trim();
  const telefone = normalizarFone(req.body.telefone);

  if (!nome) return res.status(400).json({ erro: 'Nome é obrigatório.' });
  if (!telefone) return res.status(400).json({ erro: 'Telefone é obrigatório.' });

  const dupNome = db.prepare("SELECT nome FROM clientes WHERE lower(trim(nome)) = lower(?)").get(nome);
  if (dupNome) return res.status(400).json({ erro: `Já existe um cliente com este nome: "${dupNome.nome}".` });

  const dupFone = db.prepare("SELECT nome FROM clientes WHERE telefone = ?").get(telefone);
  if (dupFone) return res.status(400).json({ erro: `Este telefone já está cadastrado para: "${dupFone.nome}".` });

  const r = db.prepare('INSERT INTO clientes (nome, telefone) VALUES (?, ?)').run(nome, telefone);
  res.status(201).json(comStats(r.lastInsertRowid));
});

router.patch('/:id', (req, res) => {
  const c = db.prepare('SELECT * FROM clientes WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ erro: 'Cliente não encontrado.' });

  const nome = req.body.nome?.trim() ?? c.nome;
  const telefone = req.body.telefone !== undefined
    ? normalizarFone(req.body.telefone)
    : c.telefone;

  if (!telefone) return res.status(400).json({ erro: 'Telefone é obrigatório.' });

  const dupNome = db.prepare("SELECT id, nome FROM clientes WHERE lower(trim(nome)) = lower(?) AND id != ?").get(nome, c.id);
  if (dupNome) return res.status(400).json({ erro: `Já existe um cliente com este nome: "${dupNome.nome}".` });

  const dupFone = db.prepare("SELECT id, nome FROM clientes WHERE telefone = ? AND id != ?").get(telefone, c.id);
  if (dupFone) return res.status(400).json({ erro: `Este telefone já está cadastrado para: "${dupFone.nome}".` });

  db.prepare('UPDATE clientes SET nome = ?, telefone = ? WHERE id = ?').run(nome, telefone, c.id);
  res.json(comStats(c.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('UPDATE vendas SET cliente_id = NULL WHERE cliente_id = ?').run(req.params.id);
  db.prepare('DELETE FROM clientes WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

export default router;
