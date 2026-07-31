import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function randomPassword() {
  return crypto.randomBytes(9).toString('base64url');
}

async function upsertUser(nome, email, envPasswordVar) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Usuário já existe, mantido: ${email}`);
    return;
  }
  const password = process.env[envPasswordVar] || randomPassword();
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { nome, email, passwordHash } });
  console.log(`Usuário criado: ${email} / senha inicial: ${password}`);
}

async function main() {
  await upsertUser('Adrieli', 'adrieli@lacolheitas.com', 'SEED_PASSWORD_ADRIELI');
  await upsertUser('Natália', 'natalia@lacolheitas.com', 'SEED_PASSWORD_NATALIA');
  console.log('\nGuarde essas senhas com segurança e troque-as após o primeiro login.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
