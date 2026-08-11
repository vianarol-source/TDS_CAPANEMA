const BASE = '/api';

export function getToken() { return localStorage.getItem('sitio_token'); }
export function getUsuario() {
  try { return JSON.parse(localStorage.getItem('sitio_usuario')); } catch { return null; }
}
export function sair() {
  localStorage.removeItem('sitio_token');
  localStorage.removeItem('sitio_usuario');
}

export async function listarUsuarios() {
  const r = await fetch(`${BASE}/usuarios`);
  if (!r.ok) throw new Error('Erro ao carregar usuários.');
  return r.json();
}

export async function criarSenha(usuarioId, senha) {
  const r = await fetch(`${BASE}/auth/criar-senha`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuarioId, senha }),
  });
  const dados = await r.json();
  if (!r.ok) throw new Error(dados.erro || 'Erro ao criar senha.');
  localStorage.setItem('sitio_token', dados.token);
  localStorage.setItem('sitio_usuario', JSON.stringify(dados.usuario));
  return dados;
}

export async function login(usuarioId, senha) {
  const r = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuarioId, senha }),
  });
  const dados = await r.json();
  if (!r.ok) throw new Error(dados.erro || 'Erro ao fazer login.');
  localStorage.setItem('sitio_token', dados.token);
  localStorage.setItem('sitio_usuario', JSON.stringify(dados.usuario));
  return dados;
}

async function chamada(caminho, opcoes = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...opcoes.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const r = await fetch(`${BASE}${caminho}`, { ...opcoes, headers });
  if (r.status === 401) { sair(); window.location.reload(); return; }
  if (r.status === 204) return null;
  const dados = await r.json();
  if (!r.ok) throw new Error(dados.erro || 'Erro na requisição.');
  return dados;
}

// Vendas
export const listarVendas = () => chamada('/vendas');
export const criarVenda = (dados) => chamada('/vendas', { method: 'POST', body: JSON.stringify(dados) });
export const atualizarVenda = (id, dados) => chamada(`/vendas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
export const removerVenda = (id) => chamada(`/vendas/${id}`, { method: 'DELETE' });
export const historicoVenda = (id) => chamada(`/vendas/${id}/historico`);

// Despesas
export const listarDespesas = () => chamada('/despesas');
export const criarDespesa = (dados) => chamada('/despesas', { method: 'POST', body: JSON.stringify(dados) });
export const removerDespesa = (id) => chamada(`/despesas/${id}`, { method: 'DELETE' });

// Usuários / senhas
export const alterarSenha = (usuarioId, senha) =>
  chamada(`/usuarios/${usuarioId}/senha`, { method: 'PATCH', body: JSON.stringify({ senha }) });
export const historicoSenha = (usuarioId) =>
  chamada(`/usuarios/${usuarioId}/historico-senha`);

// Clientes
export const listarClientes = () => chamada('/clientes');
export const criarCliente = (dados) => chamada('/clientes', { method: 'POST', body: JSON.stringify(dados) });
export const atualizarCliente = (id, dados) => chamada(`/clientes/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
export const removerCliente = (id) => chamada(`/clientes/${id}`, { method: 'DELETE' });

// Tipos de embalagem (cartelas de ovos)
export const listarTiposEmbalagem = () => chamada('/tipos-embalagem');
export const atualizarTipoEmbalagem = (id, dados) =>
  chamada(`/tipos-embalagem/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
export const historicoTipoEmbalagem = (id) => chamada(`/tipos-embalagem/${id}/historico`);
