import { useState } from 'react';
import { formatarMoeda, formatarTelefone, normalizarTelefone } from '../data.js';

const FORM_VAZIO = { nome: '', telefone: '' };

export default function Clientes({ dados }) {
  const { clientes, adicionarCliente, atualizarCliente, removerCliente } = dados;

  const [busca, setBusca] = useState('');
  const [mostrando, setMostrando] = useState(false);
  const [form, setForm] = useState(FORM_VAZIO);

  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState(FORM_VAZIO);

  const lista = clientes.filter((c) =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    formatarTelefone(c.telefone).includes(busca)
  );

  async function salvar(e) {
    e.preventDefault();
    if (!form.nome.trim()) { alert('Informe o nome do cliente.'); return; }
    if (!normalizarTelefone(form.telefone)) { alert('Telefone é obrigatório.'); return; }
    try {
      await adicionarCliente({ nome: form.nome.trim(), telefone: form.telefone });
      setForm(FORM_VAZIO);
      setMostrando(false);
    } catch (err) { alert(err.message); }
  }

  function abrirEditar(c) {
    setEditandoId(c.id);
    setEditForm({ nome: c.nome, telefone: formatarTelefone(c.telefone) });
  }

  async function salvarEdicao(id) {
    if (!editForm.nome.trim()) { alert('Informe o nome do cliente.'); return; }
    if (!normalizarTelefone(editForm.telefone)) { alert('Telefone é obrigatório.'); return; }
    try {
      await atualizarCliente(id, editForm);
      setEditandoId(null);
    } catch (err) { alert(err.message); }
  }

  async function excluir(c) {
    const msg = c.total_vendas > 0
      ? `Excluir "${c.nome}"? As ${c.total_vendas} venda(s) perderão o vínculo.`
      : `Excluir "${c.nome}"?`;
    if (!confirm(msg)) return;
    try { await removerCliente(c.id); } catch (err) { alert(err.message); }
  }

  return (
    <div>
      <div className="secao">
        <h2 className="secao-titulo">Clientes</h2>
        <input
          className="input-busca"
          type="search"
          placeholder="Buscar por nome ou telefone…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <button
          className={`botao ${mostrando ? 'botao-secundario' : ''}`}
          style={{ marginTop: '0.75rem' }}
          onClick={() => { setMostrando((v) => !v); setForm(FORM_VAZIO); }}
        >
          {mostrando ? 'Cancelar' : '+ Novo cliente'}
        </button>

        {mostrando && (
          <form className="form" onSubmit={salvar} style={{ marginTop: '0.75rem' }}>
            <div className="campo">
              <label>Nome *</label>
              <input type="text" autoFocus placeholder="Nome completo"
                value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} />
            </div>
            <div className="campo">
              <label>Telefone / WhatsApp *</label>
              <input type="tel" placeholder="(XX) XXXXX-XXXX"
                value={form.telefone} onChange={(e) => setForm((f) => ({ ...f, telefone: e.target.value }))} />
            </div>
            <button type="submit" className="botao">Salvar cliente</button>
          </form>
        )}
      </div>

      <div className="secao">
        {lista.length === 0 ? (
          <div className="vazio">
            {busca ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}
          </div>
        ) : (
          <div className="lista">
            {lista.map((c) => (
              <div key={c.id} className="item">
                {editandoId === c.id ? (
                  <div>
                    <div className="edit-venda-titulo">Editar cliente</div>
                    <div className="form" style={{ marginTop: '0.5rem' }}>
                      <div className="campo">
                        <label>Nome *</label>
                        <input type="text" autoFocus value={editForm.nome}
                          onChange={(e) => setEditForm((f) => ({ ...f, nome: e.target.value }))} />
                      </div>
                      <div className="campo">
                        <label>Telefone / WhatsApp *</label>
                        <input type="tel" value={editForm.telefone}
                          onChange={(e) => setEditForm((f) => ({ ...f, telefone: e.target.value }))} />
                      </div>
                      <div className="edit-acoes">
                        <button className="botao" onClick={() => salvarEdicao(c.id)}>Salvar</button>
                        <button className="botao botao-secundario" onClick={() => setEditandoId(null)}>Cancelar</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="item-topo">
                      <div>
                        <div className="item-titulo">{c.nome}</div>
                        <div className="item-sub">
                          <a href={`tel:${c.telefone}`} className="link-tel">
                            📞 {formatarTelefone(c.telefone)}
                          </a>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {c.total_vendas > 0 && (
                          <>
                            <div className="item-valor positivo">{formatarMoeda(c.valor_total_compras)}</div>
                            <div className="item-sub">{c.total_vendas} venda(s)</div>
                          </>
                        )}
                      </div>
                    </div>
                    {c.valor_em_aberto > 0 && (
                      <div style={{ marginTop: 4 }}>
                        <span className="selo selo-laranja">A receber: {formatarMoeda(c.valor_em_aberto)}</span>
                      </div>
                    )}
                    <div className="item-acoes">
                      <button onClick={() => abrirEditar(c)}>Editar</button>
                      <button onClick={() => excluir(c)}>Excluir</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
