import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET não definido no .env');

export function listarUsuarios(req, res) {
  const lista = db.prepare('SELECT id, nome, senha_definida FROM usuarios ORDER BY id').all();
  res.json(lista.map((u) => ({ id: u.id, nome: u.nome, senhaDefinida: !!u.senha_definida })));
}

export async function criarSenha(req, res) {
  const { usuarioId, senha } = req.body;
  if (!usuarioId || !senha || senha.length < 4) {
    return res.status(400).json({ erro: 'Senha precisa ter pelo menos 4 caracteres.' });
  }
  const usuario = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(usuarioId);
  if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });
  if (usuario.senha_definida) return res.status(400).json({ erro: 'Senha já definida. Use o login.' });

  const hash = await bcrypt.hash(senha, 10);
  db.prepare('UPDATE usuarios SET senha_hash = ?, senha_definida = 1 WHERE id = ?').run(hash, usuarioId);

  const token = jwt.sign({ id: usuario.id, nome: usuario.nome }, JWT_SECRET, { expiresIn: '180d' });
  res.json({ token, usuario: { id: usuario.id, nome: usuario.nome } });
}

export async function login(req, res) {
  const { usuarioId, senha } = req.body;
  const usuario = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(usuarioId);
  if (!usuario || !usuario.senha_definida) {
    return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
  }
  const ok = await bcrypt.compare(senha, usuario.senha_hash);
  if (!ok) return res.status(401).json({ erro: 'Senha incorreta.' });

  const token = jwt.sign({ id: usuario.id, nome: usuario.nome }, JWT_SECRET, { expiresIn: '180d' });
  res.json({ token, usuario: { id: usuario.id, nome: usuario.nome } });
}

export function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ erro: 'Não autenticado.' });
  try {
    req.usuario = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}
