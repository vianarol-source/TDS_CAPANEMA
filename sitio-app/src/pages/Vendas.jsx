import { useMemo, useState } from 'react';
import { PRODUTOS, formatarMoeda, formatarData, hojeISO, nomeProduto, formatarTelefone } from '../data.js';
import { historicoVenda } from '../api.js';

const VENDA_VAZIA = {
  cliente: '',
  clienteId: null,
  produto: 'ovos',
  descricaoProduto: '',
  quantidade: '1',
  valorUnitario: '',
  data: hojeISO(),
  formaPagamento: 'avista',
  dataVencimento: '',
  statusEntrega: 'entregue',
  observacoes: '',
};

function itensVazios(tipos) {
  return tipos.reduce((acc, t) => ({ ...acc, [t.id]: { quantidade: '', descontoValor: '', motivoDesconto: '' } }), {});
}

function formatarDataHora(iso) {
  if (!iso) return '';
  return new Date(iso.replace(' ', 'T') + 'Z')
    .toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
}

const FILTROS = [
  { id: 'todos', titulo: 'Todos' },
  { id: 'a-receber', titulo: 'A receber' },
  { id: 'entrega-pendente', titulo: 'Entrega pendente' },
];

export default function Vendas({ dados }) {
  const { vendas, adicionarVenda, atualizarVenda, removerVenda, tiposEmbalagem, atualizarTipoEmbalagem, clientes = [], adicionarCliente } = dados;

  // Formulário nova venda
  const [form, setForm] = useState(VENDA_VAZIA);
  const [itens, setItens] = useState({});
  const [filtro, setFiltro] = useState('todos');

  // Edição de preço de cartela
  const [editandoPreco, setEditandoPreco] = useState(null);
  const [novoPreco, setNovoPreco] = useState('');

  // Edição inline de venda
  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editItens, setEditItens] = useState({});

  // Histórico por venda (lazy)
  const [historicoId, setHistoricoId] = useState(null);
  const [historicos, setHistoricos] = useState({});

  // Autocomplete e criação inline de cliente
  const [sugestoes, setSugestoes] = useState([]);
  const [criandoCliente, setCriandoCliente] = useState(false);
  const [novoClienteTel, setNovoClienteTel] = useState('');

  // ── Nova venda ──────────────────────────────────────────────────────────────

  const quantidade = Number(form.quantidade) || 0;
  const valorUnitario = Number(form.valorUnitario) || 0;

  const totalItens = useMemo(() => {
    return tiposEmbalagem.reduce((soma, t) => {
      const item = itens[t.id];
      if (!item) return soma;
      const qtd = Number(item.quantidade) || 0;
      const desconto = Number(item.descontoValor) || 0;
      return soma + qtd * (t.valor_padrao - desconto);
    }, 0);
  }, [itens, tiposEmbalagem]);

  const total = form.produto === 'ovos' ? totalItens : quantidade * valorUnitario;
  const temItensOvos = tiposEmbalagem.some((t) => Number(itens[t.id]?.quantidade) > 0);

  function campo(nome, valor) {
    setForm((f) => {
      const novo = { ...f, [nome]: valor };
      if (nome === 'cliente') { novo.clienteId = null; }
      if (nome === 'produto' && valor !== 'ovos') setItens({});
      if (nome === 'produto' && valor === 'ovos') setItens(itensVazios(tiposEmbalagem));
      return novo;
    });
    if (nome === 'cliente') {
      const texto = valor.trim().toLowerCase();
      setSugestoes(texto.length >= 1
        ? clientes.filter((c) => c.nome.toLowerCase().includes(texto)).slice(0, 5)
        : []);
    }
  }

  function selecionarCliente(c) {
    setForm((f) => ({ ...f, cliente: c.nome, clienteId: c.id }));
    setSugestoes([]);
    setCriandoCliente(false);
  }

  function abrirCriarCliente() {
    setSugestoes([]);
    setNovoClienteTel('');
    setCriandoCliente(true);
  }

  async function salvarNovoCliente() {
    const nome = form.cliente.trim();
    if (!nome) { alert('Informe o nome do cliente.'); return; }
    if (!novoClienteTel.trim()) { alert('Telefone é obrigatório.'); return; }
    try {
      const novo = await adicionarCliente({ nome, telefone: novoClienteTel });
      selecionarCliente(novo);
    } catch (err) { alert(err.message); }
  }

  function campoItem(tipoId, chave, valor) {
    setItens((prev) => ({ ...prev, [tipoId]: { ...prev[tipoId], [chave]: valor } }));
  }

  async function salvarPreco(tipoId) {
    const valor = Number(novoPreco);
    if (isNaN(valor) || valor < 0) { alert('Valor inválido.'); return; }
    try {
      await atualizarTipoEmbalagem(tipoId, { valor_padrao: valor });
      setEditandoPreco(null);
      setNovoPreco('');
    } catch (e) {
      alert(e.message);
    }
  }

  async function enviar(e) {
    e.preventDefault();
    if (!form.clienteId) { alert('Selecione ou cadastre um cliente antes de salvar.'); return; }
    if (form.produto === 'ovos') {
      if (!temItensOvos) { alert('Informe a quantidade de pelo menos um tipo de cartela.'); return; }
      const itensEnvio = tiposEmbalagem
        .filter((t) => Number(itens[t.id]?.quantidade) > 0)
        .map((t) => ({
          tipoEmbalagemId: t.id,
          quantidade: Number(itens[t.id].quantidade),
          descontoValor: Number(itens[t.id]?.descontoValor) || 0,
          motivoDesconto: itens[t.id]?.motivoDesconto || '',
        }));
      try {
        await adicionarVenda({
          cliente: form.cliente.trim() || 'Não informado',
          clienteId: form.clienteId,
          produto: 'ovos',
          data: form.data,
          formaPagamento: form.formaPagamento,
          statusPagamento: form.formaPagamento === 'avista' ? 'pago' : 'pendente',
          dataVencimento: form.formaPagamento === 'prazo' ? form.dataVencimento : '',
          statusEntrega: form.statusEntrega,
          observacoes: form.observacoes.trim(),
          itens: itensEnvio,
        });
        setForm(VENDA_VAZIA);
        setItens(itensVazios(tiposEmbalagem));
        setCriandoCliente(false);
      } catch (err) { alert(err.message); }
    } else {
      if (total <= 0) { alert('Informe a quantidade e o valor para calcular o total da venda.'); return; }
      try {
        await adicionarVenda({
          cliente: form.cliente.trim() || 'Não informado',
          clienteId: form.clienteId,
          produto: form.produto,
          descricaoProduto: form.produto === 'outro' ? form.descricaoProduto.trim() : '',
          quantidade,
          valorUnitario,
          valorTotal: total,
          data: form.data,
          formaPagamento: form.formaPagamento,
          statusPagamento: form.formaPagamento === 'avista' ? 'pago' : 'pendente',
          dataVencimento: form.formaPagamento === 'prazo' ? form.dataVencimento : '',
          statusEntrega: form.statusEntrega,
          observacoes: form.observacoes.trim(),
        });
        setForm(VENDA_VAZIA);
        setCriandoCliente(false);
      } catch (err) { alert(err.message); }
    }
  }

  // ── Ações rápidas de status ─────────────────────────────────────────────────

  async function alterarStatus(id, alteracoes) {
    try { await atualizarVenda(id, alteracoes); } catch (e) { alert(e.message); }
  }

  async function excluir(id) {
    if (!confirm('Excluir esta venda?')) return;
    try { await removerVenda(id); } catch (e) { alert(e.message); }
  }

  // ── Edição completa de venda ────────────────────────────────────────────────

  function abrirEditar(v) {
    if (editandoId === v.id) { setEditandoId(null); return; }
    setHistoricoId(null);
    setEditandoId(v.id);
    setEditForm({
      cliente: v.cliente,
      data: v.data,
      formaPagamento: v.formaPagamento || 'avista',
      dataVencimento: v.dataVencimento || '',
      statusPagamento: v.statusPagamento,
      statusEntrega: v.statusEntrega,
      observacoes: v.observacoes || '',
      quantidade: String(v.quantidade),
      valorUnitario: String(v.valorUnitario),
      descricaoProduto: v.descricaoProduto || '',
    });
    if (v.produto === 'ovos') {
      const ei = {};
      for (const t of tiposEmbalagem) {
        const item = v.itens?.find((i) => i.tipoEmbalagemId === t.id);
        ei[t.id] = {
          quantidade: item ? String(item.quantidade) : '',
          descontoValor: item ? String(item.descontoValor) : '',
          motivoDesconto: item ? item.motivoDesconto : '',
        };
      }
      setEditItens(ei);
    }
  }

  async function salvarEdicao(v) {
    const payload = { ...editForm };
    // Sincroniza statusPagamento com formaPagamento se mudou
    if (editForm.formaPagamento === 'avista') {
      payload.statusPagamento = 'pago';
      payload.dataVencimento = '';
    }
    if (v.produto === 'ovos') {
      payload.itens = tiposEmbalagem
        .filter((t) => Number(editItens[t.id]?.quantidade) > 0)
        .map((t) => ({
          tipoEmbalagemId: t.id,
          quantidade: Number(editItens[t.id].quantidade),
          descontoValor: Number(editItens[t.id]?.descontoValor) || 0,
          motivoDesconto: editItens[t.id]?.motivoDesconto || '',
        }));
    } else {
      payload.valorTotal = Number(editForm.quantidade) * Number(editForm.valorUnitario);
    }
    try {
      await atualizarVenda(v.id, payload);
      setEditandoId(null);
      // Atualiza histórico se estava aberto
      if (historicos[v.id] !== undefined) {
        const h = await historicoVenda(v.id);
        setHistoricos((prev) => ({ ...prev, [v.id]: h }));
      }
    } catch (e) { alert(e.message); }
  }

  // ── Histórico de alterações ─────────────────────────────────────────────────

  async function toggleHistorico(id) {
    if (historicoId === id) { setHistoricoId(null); return; }
    setEditandoId(null);
    setHistoricoId(id);
    if (historicos[id] === undefined) {
      const h = await historicoVenda(id);
      setHistoricos((prev) => ({ ...prev, [id]: h }));
    }
  }

  // ── Filtros ─────────────────────────────────────────────────────────────────

  const listaFiltrada = useMemo(() => {
    if (filtro === 'a-receber') return vendas.filter((v) => v.statusPagamento === 'pendente');
    if (filtro === 'entrega-pendente') return vendas.filter((v) => v.statusEntrega === 'pendente');
    return vendas;
  }, [vendas, filtro]);

  const hoje = hojeISO();

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* ── Tabela de preços ── */}
      {tiposEmbalagem.length > 0 && (
        <div className="secao">
          <h2 className="secao-titulo">Preço atual das cartelas</h2>
          <p className="ajuda">Qualquer pessoa pode atualizar o preço. A alteração fica registrada.</p>
          <div className="lista-precos">
            {tiposEmbalagem.map((t) => (
              <div key={t.id} className="item-preco">
                <span className="item-preco-nome">🥚 {t.nome} ({t.qtd_ovos} ovos)</span>
                {editandoPreco === t.id ? (
                  <span className="item-preco-editar">
                    <input
                      type="number" min="0" step="0.01" autoFocus
                      value={novoPreco} onChange={(e) => setNovoPreco(e.target.value)}
                      style={{ width: 90 }}
                    />
                    <button className="botao-mini" onClick={() => salvarPreco(t.id)}>Salvar</button>
                    <button className="botao-mini botao-secundario" onClick={() => setEditandoPreco(null)}>Cancelar</button>
                  </span>
                ) : (
                  <span className="item-preco-valor">
                    {formatarMoeda(t.valor_padrao)}
                    <button className="botao-mini botao-secundario"
                      onClick={() => { setEditandoPreco(t.id); setNovoPreco(String(t.valor_padrao)); }}>
                      Editar
                    </button>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Formulário de nova venda ── */}
      <div className="secao">
        <h2 className="secao-titulo">Nova venda / pedido</h2>
        <p className="ajuda">
          Cadastre cada venda ou pedido aqui. Se o cliente vai pagar depois, escolha "a prazo".
          Se o produto ainda não foi entregue, marque "pendente de entrega".
        </p>
        <form className="form" onSubmit={enviar}>
          <div className="campo" style={{ position: 'relative' }}>
            <label htmlFor="cliente">
              Cliente *{form.clienteId && <span className="badge badge-verde" style={{ marginLeft: 6 }}>✓ vinculado</span>}
            </label>
            <input id="cliente" type="text" placeholder="Digite o nome para buscar…"
              value={form.cliente}
              onChange={(e) => campo('cliente', e.target.value)}
              onBlur={() => setTimeout(() => setSugestoes([]), 150)}
              autoComplete="off"
            />
            {sugestoes.length > 0 && (
              <ul className="autocomplete-lista">
                {sugestoes.map((c) => (
                  <li key={c.id} onMouseDown={() => selecionarCliente(c)}>
                    <span className="autocomplete-nome">{c.nome}</span>
                    <span className="autocomplete-tel">{formatarTelefone(c.telefone)}</span>
                  </li>
                ))}
                {form.cliente.trim().length >= 2 && (
                  <li className="autocomplete-criar" onMouseDown={abrirCriarCliente}>
                    ➕ Criar "{form.cliente.trim()}" como novo cliente
                  </li>
                )}
              </ul>
            )}
            {sugestoes.length === 0 && form.cliente.trim().length >= 2 && !form.clienteId && (
              <ul className="autocomplete-lista">
                <li className="autocomplete-criar" onMouseDown={abrirCriarCliente}>
                  ➕ Criar "{form.cliente.trim()}" como novo cliente
                </li>
              </ul>
            )}
          </div>

          {criandoCliente && (
            <div className="criar-cliente-inline">
              <div className="edit-venda-titulo">Novo cliente: {form.cliente.trim()}</div>
              <div className="campo">
                <label>Telefone / WhatsApp *</label>
                <input type="tel" autoFocus placeholder="(XX) XXXXX-XXXX"
                  value={novoClienteTel}
                  onChange={(e) => setNovoClienteTel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), salvarNovoCliente())}
                />
              </div>
              <div className="edit-acoes">
                <button type="button" className="botao" onClick={salvarNovoCliente}>Criar e selecionar</button>
                <button type="button" className="botao botao-secundario" onClick={() => setCriandoCliente(false)}>Cancelar</button>
              </div>
            </div>
          )}
          <div className="campo">
            <label htmlFor="produto">Produto</label>
            <select id="produto" value={form.produto} onChange={(e) => campo('produto', e.target.value)}>
              {PRODUTOS.map((p) => <option key={p.id} value={p.id}>{p.emoji} {p.nome}</option>)}
            </select>
          </div>
          {form.produto === 'outro' && (
            <div className="campo">
              <label htmlFor="descricaoProduto">Qual produto?</label>
              <input id="descricaoProduto" type="text" placeholder="Descreva o produto"
                value={form.descricaoProduto} onChange={(e) => campo('descricaoProduto', e.target.value)} />
            </div>
          )}
          {form.produto === 'ovos' && tiposEmbalagem.length > 0 && (
            <div className="campo">
              <label>Cartelas</label>
              <p className="ajuda" style={{ marginTop: 0 }}>
                Informe a quantidade de cada tipo. Deixe em branco o que não foi vendido.
              </p>
              {tiposEmbalagem.map((t) => {
                const item = itens[t.id] || { quantidade: '', descontoValor: '', motivoDesconto: '' };
                const qtd = Number(item.quantidade) || 0;
                const desconto = Number(item.descontoValor) || 0;
                const subtotal = qtd * (t.valor_padrao - desconto);
                return (
                  <div key={t.id} className="cartela-item">
                    <div className="cartela-titulo">🥚 {t.nome} — {formatarMoeda(t.valor_padrao)} cada</div>
                    <div className="campo-linha">
                      <div className="campo">
                        <label>Quantidade</label>
                        <input type="number" min="0" step="1" placeholder="0"
                          value={item.quantidade} onChange={(e) => campoItem(t.id, 'quantidade', e.target.value)} />
                      </div>
                      {qtd > 0 && (
                        <div className="campo">
                          <label>Desconto (R$)</label>
                          <input type="number" min="0" step="0.01" placeholder="0,00"
                            value={item.descontoValor} onChange={(e) => campoItem(t.id, 'descontoValor', e.target.value)} />
                        </div>
                      )}
                    </div>
                    {qtd > 0 && desconto > 0 && (
                      <div className="campo">
                        <label>Motivo do desconto</label>
                        <input type="text" placeholder="Ex: cliente fiel"
                          value={item.motivoDesconto} onChange={(e) => campoItem(t.id, 'motivoDesconto', e.target.value)} />
                      </div>
                    )}
                    {qtd > 0 && (
                      <div className="cartela-subtotal">
                        Subtotal: {formatarMoeda(subtotal)}
                        {desconto > 0 && <span className="selo selo-laranja">- {formatarMoeda(desconto * qtd)}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {form.produto !== 'ovos' && (
            <div className="campo-linha">
              <div className="campo">
                <label htmlFor="quantidade">Quantidade</label>
                <input id="quantidade" type="number" min="0" step="1"
                  value={form.quantidade} onChange={(e) => campo('quantidade', e.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor="valorUnitario">Valor unitário (R$)</label>
                <input id="valorUnitario" type="number" min="0" step="0.01" placeholder="0,00"
                  value={form.valorUnitario} onChange={(e) => campo('valorUnitario', e.target.value)} />
              </div>
            </div>
          )}
          <div className="total-destacado">Total: {formatarMoeda(total)}</div>
          <div className="campo">
            <label htmlFor="data">Data da venda</label>
            <input id="data" type="date" value={form.data} onChange={(e) => campo('data', e.target.value)} />
          </div>
          <div className="campo">
            <label>Forma de pagamento</label>
            <div className="opcoes">
              <button type="button" className={`opcao-botao ${form.formaPagamento === 'avista' ? 'selecionada' : ''}`}
                onClick={() => campo('formaPagamento', 'avista')}>À vista</button>
              <button type="button" className={`opcao-botao ${form.formaPagamento === 'prazo' ? 'selecionada' : ''}`}
                onClick={() => campo('formaPagamento', 'prazo')}>A prazo</button>
            </div>
          </div>
          {form.formaPagamento === 'prazo' && (
            <div className="campo">
              <label htmlFor="dataVencimento">Data prevista para pagamento</label>
              <input id="dataVencimento" type="date" value={form.dataVencimento}
                onChange={(e) => campo('dataVencimento', e.target.value)} />
            </div>
          )}
          <div className="campo">
            <label>Entrega</label>
            <div className="opcoes">
              <button type="button" className={`opcao-botao ${form.statusEntrega === 'entregue' ? 'selecionada' : ''}`}
                onClick={() => campo('statusEntrega', 'entregue')}>Já entregue</button>
              <button type="button" className={`opcao-botao ${form.statusEntrega === 'pendente' ? 'selecionada' : ''}`}
                onClick={() => campo('statusEntrega', 'pendente')}>Pendente de entrega</button>
            </div>
          </div>
          <div className="campo">
            <label htmlFor="observacoes">Observações</label>
            <textarea id="observacoes" rows="2" placeholder="Ex: combinar entrega na sexta-feira"
              value={form.observacoes} onChange={(e) => campo('observacoes', e.target.value)} />
          </div>
          <button type="submit" className="botao">Salvar venda</button>
        </form>
      </div>

      {/* ── Lista de vendas ── */}
      <div className="secao">
        <h2 className="secao-titulo">Vendas e pedidos</h2>
        <div className="filtros">
          {FILTROS.map((f) => (
            <button key={f.id} className={`filtro-chip ${filtro === f.id ? 'ativo' : ''}`}
              onClick={() => setFiltro(f.id)}>{f.titulo}</button>
          ))}
        </div>

        {listaFiltrada.length === 0 ? (
          <div className="vazio">Nenhuma venda encontrada por aqui.</div>
        ) : (
          <div className="lista">
            {listaFiltrada.map((v) => {
              const vencida = v.statusPagamento === 'pendente' && v.dataVencimento && v.dataVencimento < hoje;
              const estaEditando = editandoId === v.id;
              const estaHistorico = historicoId === v.id;

              return (
                <div className="item" key={v.id}>
                  {/* Info principal */}
                  <div className="item-topo">
                    <div>
                      <div className="item-titulo">{v.cliente}</div>
                      {v.itens?.length > 0 ? (
                        <div className="item-sub">
                          {v.itens.map((i) => (
                            <span key={i.id}>
                              🥚 {i.tipoNome}: {i.quantidade}
                              {i.descontoValor > 0 && <span className="selo selo-laranja" style={{ marginLeft: 4 }}>-{formatarMoeda(i.descontoValor)}/un</span>}
                            </span>
                          )).reduce((acc, el) => acc.length ? [...acc, ' · ', el] : [el], [])}
                        </div>
                      ) : (
                        <div className="item-sub">
                          {nomeProduto(v.produto)}{v.descricaoProduto ? ` (${v.descricaoProduto})` : ''}
                          {v.valorUnitario > 0 && ` · ${v.quantidade} x ${formatarMoeda(v.valorUnitario)}`}
                        </div>
                      )}
                      <div className="item-sub">{formatarData(v.data)}</div>
                    </div>
                    <div className="item-valor">{formatarMoeda(v.valorTotal)}</div>
                  </div>

                  <div className="item-rodape">
                    {v.statusPagamento === 'pago'
                      ? <span className="selo selo-verde">Pago</span>
                      : <span className="selo selo-laranja">A receber{v.dataVencimento ? ` até ${formatarData(v.dataVencimento)}` : ''}</span>}
                    {vencida && <span className="selo selo-vermelho">Vencida</span>}
                    {v.statusEntrega === 'entregue'
                      ? <span className="selo selo-verde">Entregue</span>
                      : <span className="selo selo-azul">Pendente de entrega</span>}
                  </div>

                  {v.observacoes && <div className="item-sub" style={{ marginTop: 8 }}>📝 {v.observacoes}</div>}

                  {/* Ações */}
                  <div className="item-acoes">
                    {v.statusPagamento === 'pendente' && (
                      <button onClick={() => alterarStatus(v.id, { statusPagamento: 'pago' })}>Marcar como pago</button>
                    )}
                    {v.statusEntrega === 'pendente' && (
                      <button onClick={() => alterarStatus(v.id, { statusEntrega: 'entregue' })}>Marcar como entregue</button>
                    )}
                    <button className={estaEditando ? 'ativo' : ''} onClick={() => abrirEditar(v)}>
                      {estaEditando ? 'Fechar edição' : 'Editar'}
                    </button>
                    <button className={estaHistorico ? 'ativo' : ''} onClick={() => toggleHistorico(v.id)}>
                      {estaHistorico ? 'Fechar histórico' : 'Histórico'}
                    </button>
                    <button onClick={() => excluir(v.id)}>Excluir</button>
                  </div>

                  {/* ── Formulário de edição inline ── */}
                  {estaEditando && (
                    <div className="edit-venda">
                      <div className="edit-venda-titulo">Editar venda</div>

                      <div className="campo">
                        <label>Cliente</label>
                        <input type="text" value={editForm.cliente}
                          onChange={(e) => setEditForm((f) => ({ ...f, cliente: e.target.value }))} />
                      </div>

                      <div className="campo">
                        <label>Data da venda</label>
                        <input type="date" value={editForm.data}
                          onChange={(e) => setEditForm((f) => ({ ...f, data: e.target.value }))} />
                      </div>

                      {v.produto !== 'ovos' && (
                        <div className="campo-linha">
                          <div className="campo">
                            <label>Quantidade</label>
                            <input type="number" min="0" value={editForm.quantidade}
                              onChange={(e) => setEditForm((f) => ({ ...f, quantidade: e.target.value }))} />
                          </div>
                          <div className="campo">
                            <label>Valor unitário (R$)</label>
                            <input type="number" min="0" step="0.01" value={editForm.valorUnitario}
                              onChange={(e) => setEditForm((f) => ({ ...f, valorUnitario: e.target.value }))} />
                          </div>
                        </div>
                      )}

                      {v.produto === 'outro' && (
                        <div className="campo">
                          <label>Descrição do produto</label>
                          <input type="text" value={editForm.descricaoProduto}
                            onChange={(e) => setEditForm((f) => ({ ...f, descricaoProduto: e.target.value }))} />
                        </div>
                      )}

                      <div className="campo">
                        <label>Forma de pagamento</label>
                        <div className="opcoes">
                          <button type="button"
                            className={`opcao-botao ${editForm.formaPagamento === 'avista' ? 'selecionada' : ''}`}
                            onClick={() => setEditForm((f) => ({ ...f, formaPagamento: 'avista', statusPagamento: 'pago', dataVencimento: '' }))}>
                            À vista
                          </button>
                          <button type="button"
                            className={`opcao-botao ${editForm.formaPagamento === 'prazo' ? 'selecionada' : ''}`}
                            onClick={() => setEditForm((f) => ({ ...f, formaPagamento: 'prazo', statusPagamento: 'pendente' }))}>
                            A prazo
                          </button>
                        </div>
                      </div>

                      {editForm.formaPagamento === 'prazo' && (
                        <div className="campo">
                          <label>Data prevista para pagamento</label>
                          <input type="date" value={editForm.dataVencimento}
                            onChange={(e) => setEditForm((f) => ({ ...f, dataVencimento: e.target.value }))} />
                        </div>
                      )}

                      {v.produto === 'ovos' && (
                        <div className="campo">
                          <label>Cartelas</label>
                          {tiposEmbalagem.map((t) => (
                            <div key={t.id} className="cartela-item">
                              <div className="cartela-titulo">🥚 {t.nome}</div>
                              <div className="campo-linha">
                                <div className="campo">
                                  <label>Quantidade</label>
                                  <input type="number" min="0" step="1"
                                    value={editItens[t.id]?.quantidade || ''}
                                    onChange={(e) => setEditItens((prev) => ({
                                      ...prev, [t.id]: { ...(prev[t.id] || {}), quantidade: e.target.value },
                                    }))} />
                                </div>
                                <div className="campo">
                                  <label>Desconto (R$)</label>
                                  <input type="number" min="0" step="0.01"
                                    value={editItens[t.id]?.descontoValor || ''}
                                    onChange={(e) => setEditItens((prev) => ({
                                      ...prev, [t.id]: { ...(prev[t.id] || {}), descontoValor: e.target.value },
                                    }))} />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {editForm.formaPagamento === 'prazo' && (
                        <div className="campo">
                          <label>Status pagamento</label>
                          <div className="opcoes">
                            <button type="button"
                              className={`opcao-botao ${editForm.statusPagamento === 'pago' ? 'selecionada' : ''}`}
                              onClick={() => setEditForm((f) => ({ ...f, statusPagamento: 'pago' }))}>Pago</button>
                            <button type="button"
                              className={`opcao-botao ${editForm.statusPagamento === 'pendente' ? 'selecionada' : ''}`}
                              onClick={() => setEditForm((f) => ({ ...f, statusPagamento: 'pendente' }))}>Pendente</button>
                          </div>
                        </div>
                      )}

                      <div className="campo">
                        <label>Status entrega</label>
                        <div className="opcoes">
                          <button type="button"
                            className={`opcao-botao ${editForm.statusEntrega === 'entregue' ? 'selecionada' : ''}`}
                            onClick={() => setEditForm((f) => ({ ...f, statusEntrega: 'entregue' }))}>Entregue</button>
                          <button type="button"
                            className={`opcao-botao ${editForm.statusEntrega === 'pendente' ? 'selecionada' : ''}`}
                            onClick={() => setEditForm((f) => ({ ...f, statusEntrega: 'pendente' }))}>Pendente</button>
                        </div>
                      </div>

                      <div className="campo">
                        <label>Observações</label>
                        <textarea rows="2" value={editForm.observacoes}
                          onChange={(e) => setEditForm((f) => ({ ...f, observacoes: e.target.value }))} />
                      </div>

                      <div className="edit-acoes">
                        <button className="botao" onClick={() => salvarEdicao(v)}>Salvar alterações</button>
                        <button className="botao botao-secundario" onClick={() => setEditandoId(null)}>Cancelar</button>
                      </div>
                    </div>
                  )}

                  {/* ── Histórico de alterações ── */}
                  {estaHistorico && (
                    <div className="historico-venda">
                      <div className="historico-venda-titulo">Histórico de alterações</div>
                      {(historicos[v.id] || []).length === 0 ? (
                        <p className="ajuda">Nenhuma alteração registrada nesta venda.</p>
                      ) : (
                        <ul className="lista-hist-venda">
                          {(historicos[v.id] || []).map((h) => (
                            <li key={h.id}>
                              <span className="hist-v-campo">{h.campo}</span>
                              <span className="hist-v-mudanca">
                                <span className="hist-v-antes">{h.valor_anterior || '—'}</span>
                                <span className="hist-v-seta">→</span>
                                <span className="hist-v-depois">{h.valor_novo || '—'}</span>
                              </span>
                              <span className="hist-v-meta">
                                por {h.usuario_nome} · {formatarDataHora(h.alterado_em)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
