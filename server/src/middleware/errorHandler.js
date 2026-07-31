import { HttpError } from '../utils/httpError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: 'Rota não encontrada.' });
}

export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Registro não encontrado.' });
  }
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: 'Dados inválidos.', details: err.issues });
  }
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
}
