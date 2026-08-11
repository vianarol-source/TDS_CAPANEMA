import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'dados', 'sitio.db');
mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// ─── Tabelas base (sempre idempotentes) ───────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nome        TEXT NOT NULL UNIQUE,
    senha_hash  TEXT,
    senha_definida INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS clientes (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      TEXT NOT NULL UNIQUE,
    telefone  TEXT DEFAULT '',
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vendas (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente          TEXT NOT NULL,
    produto          TEXT NOT NULL,
    descricao_produto TEXT DEFAULT '',
    quantidade       REAL NOT NULL,
    valor_unitario   REAL NOT NULL,
    valor_total      REAL NOT NULL,
    data             TEXT NOT NULL,
    forma_pagamento  TEXT NOT NULL,
    status_pagamento TEXT NOT NULL,
    data_vencimento  TEXT,
    status_entrega   TEXT NOT NULL,
    observacoes      TEXT DEFAULT '',
    usuario_nome     TEXT,
    criado_em        TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS despesas (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    data         TEXT NOT NULL,
    categoria    TEXT NOT NULL,
    descricao    TEXT DEFAULT '',
    valor        REAL NOT NULL,
    usuario_nome TEXT,
    criado_em    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Bloco 1: tipos de embalagem de ovos
  CREATE TABLE IF NOT EXISTS tipos_embalagem (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    nome         TEXT NOT NULL UNIQUE,
    qtd_ovos     INTEGER NOT NULL,
    valor_padrao REAL NOT NULL DEFAULT 0
  );

  -- Bloco 1: itens de uma venda (múltiplos tipos de cartela por pedido)
  CREATE TABLE IF NOT EXISTS itens_entrega (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id            INTEGER NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
    tipo_embalagem_id   INTEGER NOT NULL REFERENCES tipos_embalagem(id),
    quantidade          INTEGER NOT NULL,
    valor_tabela        REAL NOT NULL,
    desconto_valor      REAL NOT NULL DEFAULT 0,
    valor_unitario_final REAL NOT NULL,
    motivo_desconto     TEXT DEFAULT ''
  );

  -- Bloco 1: rastreio de quem alterou o valor_padrao de cada cartela
  CREATE TABLE IF NOT EXISTS historico_valor_padrao (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo_embalagem_id INTEGER NOT NULL REFERENCES tipos_embalagem(id),
    valor_anterior    REAL NOT NULL,
    valor_novo        REAL NOT NULL,
    usuario_nome      TEXT NOT NULL,
    alterado_em       TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Bloco 2: rastreio de cada alteração feita em uma venda
  CREATE TABLE IF NOT EXISTS historico_entrega (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id      INTEGER NOT NULL REFERENCES vendas(id) ON DELETE CASCADE,
    campo         TEXT NOT NULL,
    valor_anterior TEXT,
    valor_novo    TEXT,
    usuario_nome  TEXT NOT NULL,
    alterado_em   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Rastreio de alterações de senha
  CREATE TABLE IF NOT EXISTS historico_senha (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id          INTEGER NOT NULL REFERENCES usuarios(id),
    usuario_nome        TEXT NOT NULL,
    alterado_por_nome   TEXT NOT NULL,
    alterado_em         TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// ─── Migrações idempotentes (ADD COLUMN em tabelas existentes) ────────────────
// SQLite não tem "ADD COLUMN IF NOT EXISTS" — usamos try/catch vazio.
const migracoes = [
  'ALTER TABLE vendas ADD COLUMN cliente_id INTEGER REFERENCES clientes(id)',
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_clientes_tel ON clientes(telefone) WHERE telefone != '' AND telefone IS NOT NULL",
];
for (const sql of migracoes) {
  try { db.exec(sql); } catch (_) { /* já aplicado */ }
}

// ─── Dados iniciais ───────────────────────────────────────────────────────────
const USUARIOS_PADRAO = ['Adriele', 'Ana Maria', 'Bethânia', 'Desenvolvedor'];
const inserirUsuario = db.prepare(
  'INSERT INTO usuarios (nome, senha_definida) VALUES (?, 0) ON CONFLICT(nome) DO NOTHING'
);
for (const nome of USUARIOS_PADRAO) inserirUsuario.run(nome);

const inserirTipo = db.prepare(
  'INSERT INTO tipos_embalagem (nome, qtd_ovos, valor_padrao) VALUES (?, ?, 0) ON CONFLICT(nome) DO NOTHING'
);
inserirTipo.run('Cartela 12', 12);
inserirTipo.run('Cartela 30', 30);

// ─── Verificação de integridade na inicialização ──────────────────────────────
const { n: nVendas } = db.prepare('SELECT COUNT(*) as n FROM vendas').get();
const { n: nDespesas } = db.prepare('SELECT COUNT(*) as n FROM despesas').get();
console.log(`[db] ${nVendas} vendas | ${nDespesas} despesas na base de dados.`);
