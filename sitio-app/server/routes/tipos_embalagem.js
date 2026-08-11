import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const tipos = db.prepare('SELECT * FROM tipos_embalagem ORDER BY qtd_ovos').all();
  res.json(tipos);
});

// Qualquer usuário autenticado pode alterar o valor_padrao; a mudança fica rastreada.
router.patch('/:id', (req, res) => {
  const tipo = db.prepare('SELECT * FROM tipos_embalagem WHERE id = ?').get(req.params.id);
  if (!tipo) return res.status(404).json({ erro: 'Tipo de embalagem não encontrado.' });

  const novoValor = Number(req.body.valor_padrao);
  if (isNaN(novoValor) || novoValor < 0) {
    return res.status(400).json({ erro: 'Valor inválido.' });
  }

  db.transaction(() => {
    db.prepare(
      `INSERT INTO historico_valor_padrao
         (tipo_embalagem_id, valor_anterior, valor_novo, usuario_nome)
       VALUES (?, ?, ?, ?)`
    ).run(tipo.id, tipo.valor_padrao, novoValor, req.usuario.nome);

    db.prepare('UPDATE tipos_embalagem SET valor_padrao = ? WHERE id = ?').run(novoValor, tipo.id);
  })();

  res.json(db.prepare('SELECT * FROM tipos_embalagem WHERE id = ?').get(tipo.id));
});

// Histórico de alterações de preço de um tipo
router.get('/:id/historico', (req, res) => {
  const historico = db
    .prepare(
      `SELECT h.*, u.nome as usuario_nome_display
       FROM historico_valor_padrao h
       LEFT JOIN usuarios u ON u.nome = h.usuario_nome
       WHERE h.tipo_embalagem_id = ?
       ORDER BY h.alterado_em DESC`
    )
    .all(req.params.id);
  res.json(historico);
});

export default router;
