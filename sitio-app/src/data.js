export const PRODUTOS = [
  { id: 'ovos', nome: 'Ovos', emoji: '🥚' },
  { id: 'frutas', nome: 'Frutas', emoji: '🍓' },
  { id: 'geleias', nome: 'Geleias', emoji: '🍯' },
  { id: 'bolos', nome: 'Bolos', emoji: '🎂' },
  { id: 'bolachas', nome: 'Bolachas', emoji: '🍪' },
  { id: 'macarrao', nome: 'Macarrão', emoji: '🍝' },
  { id: 'outro', nome: 'Outro', emoji: '📦' },
];

export const CATEGORIAS_DESPESA = [
  'Ração e alimentação animal',
  'Insumos de produção',
  'Embalagens',
  'Transporte e combustível',
  'Energia e água',
  'Manutenção e equipamentos',
  'Outras despesas',
];

export function hojeISO() {
  const d = new Date();
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

export function mesAtual() {
  return hojeISO().slice(0, 7);
}

export function formatarMoeda(valor) {
  return (Number(valor) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarData(iso) {
  if (!iso) return '';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function nomeProduto(id) {
  const p = PRODUTOS.find((p) => p.id === id);
  return p ? `${p.emoji} ${p.nome}` : id;
}
