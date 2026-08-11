import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

function paraDespesaPublica(d) {
  return {
    id: d.id,
    data: d.data,
    categoria: d.categoria,
    descricao: d.descricao,
    valor: d.valor,
    registradoPor: d.usuario_nome,
  };
}

router.get('/', (req, res) => {
  const linhas = db.prepare('SELECT * FROM despesas ORDER BY data DESC, id DESC').all();
  res.json(linhas.map(paraDespesaPublica));
});

router.post('/', (req, res) => {
  const d = req.body;
  if (!d.categoria || !d.data || !d.valor) {
    return res.status(400).json({ erro: 'Dados da despesa incompletos.' });
  }
  const r = db
    .prepare(
      `INSERT INTO despesas (data, categoria, descricao, valor, usuario_nome)
       VALUES (@data, @categoria, @descricao, @valor, @usuarioNome)`
    )
    .run({
      data: d.data,
      categoria: d.categoria,
      descricao: d.descricao?.trim() || '',
      valor: Number(d.valor),
      usuarioNome: req.usuario.nome,
    });
  const nova = db.prepare('SELECT * FROM despesas WHERE id = ?').get(r.lastInsertRowid);
  res.status(201).json(paraDespesaPublica(nova));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM despesas WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

export default router;
