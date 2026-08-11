import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listarUsuarios, criarSenha, login, requireAuth, alterarSenha, historicoSenha } from './auth.js';
import vendasRouter from './routes/vendas.js';
import despesasRouter from './routes/despesas.js';
import tiposEmbalagemRouter from './routes/tipos_embalagem.js';
import clientesRouter from './routes/clientes.js';
import './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

// Rotas públicas
app.get('/api/usuarios', listarUsuarios);
app.post('/api/auth/criar-senha', criarSenha);
app.post('/api/auth/login', login);

// Rotas protegidas
app.patch('/api/usuarios/:id/senha', requireAuth, alterarSenha);
app.get('/api/usuarios/:id/historico-senha', requireAuth, historicoSenha);
app.use('/api/vendas', requireAuth, vendasRouter);
app.use('/api/despesas', requireAuth, despesasRouter);
app.use('/api/tipos-embalagem', requireAuth, tiposEmbalagemRouter);
app.use('/api/clientes', requireAuth, clientesRouter);

// Frontend (SPA)
const distDir = path.join(__dirname, '..', 'dist');
app.use(express.static(distDir));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Sítio Possatto rodando na porta ${PORT}`));
