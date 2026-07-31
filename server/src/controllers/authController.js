import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

function signToken(user) {
  return jwt.sign({ sub: user.id, nome: user.nome, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
}

export const login = asyncHandler(async (req, res) => {
  const { email, senha } = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.ativo) {
    throw new HttpError(401, 'E-mail ou senha inválidos.');
  }
  const valid = await bcrypt.compare(senha, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'E-mail ou senha inválidos.');
  }
  const token = signToken(user);
  res.json({
    token,
    user: { id: user.id, nome: user.nome, email: user.email },
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new HttpError(404, 'Usuário não encontrado.');
  res.json({ id: user.id, nome: user.nome, email: user.email });
});

const changePasswordSchema = z.object({
  senhaAtual: z.string().min(1),
  novaSenha: z.string().min(6),
});

export const changePassword = asyncHandler(async (req, res) => {
  const { senhaAtual, novaSenha } = changePasswordSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await bcrypt.compare(senhaAtual, user.passwordHash);
  if (!valid) throw new HttpError(401, 'Senha atual incorreta.');
  const passwordHash = await bcrypt.hash(novaSenha, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  res.json({ ok: true });
});
