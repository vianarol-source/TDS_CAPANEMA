import express from 'express';
import cors from 'cors';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import clienteRoutes from './routes/clienteRoutes.js';
import safraRoutes from './routes/safraRoutes.js';
import localArmazenagemRoutes from './routes/localArmazenagemRoutes.js';
import servicoRoutes from './routes/servicoRoutes.js';
import despesaRoutes from './routes/despesaRoutes.js';
import recebimentoRoutes from './routes/recebimentoRoutes.js';
import contasRoutes from './routes/contasRoutes.js';
import estoqueRoutes from './routes/estoqueRoutes.js';
import manutencaoRoutes from './routes/manutencaoRoutes.js';
import documentoRoutes from './routes/documentoRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import relatorioRoutes from './routes/relatorioRoutes.js';
import buscaRoutes from './routes/buscaRoutes.js';
import lixeiraRoutes from './routes/lixeiraRoutes.js';
import metaRoutes from './routes/metaRoutes.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/meta', requireAuth, metaRoutes);
  app.use('/api/clientes', requireAuth, clienteRoutes);
  app.use('/api/safras', requireAuth, safraRoutes);
  app.use('/api/locais-armazenagem', requireAuth, localArmazenagemRoutes);
  app.use('/api/servicos', requireAuth, servicoRoutes);
  app.use('/api/despesas', requireAuth, despesaRoutes);
  app.use('/api/recebimentos', requireAuth, recebimentoRoutes);
  app.use('/api/contas', requireAuth, contasRoutes);
  app.use('/api/estoque', requireAuth, estoqueRoutes);
  app.use('/api/manutencoes', requireAuth, manutencaoRoutes);
  app.use('/api/documentos', requireAuth, documentoRoutes);
  app.use('/api/dashboard', requireAuth, dashboardRoutes);
  app.use('/api/relatorios', requireAuth, relatorioRoutes);
  app.use('/api/busca', requireAuth, buscaRoutes);
  app.use('/api/lixeira', requireAuth, lixeiraRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
