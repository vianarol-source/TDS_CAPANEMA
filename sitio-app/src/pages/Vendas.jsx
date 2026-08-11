import { useMemo, useState } from 'react';
import { PRODUTOS, formatarMoeda, formatarData, hojeISO, nomeProduto } from '../data.js';

const VENDA_VAZIA = {
  cliente: '',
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

// Estado inicial para os itens de cartela (um por tipo de embalagem)
function itensVazios(tipos) {
  return tipos.reduce((acc, t) => ({ ...acc, [t.id]: { quantidade: '', descontoValor: '', motivoDesconto: '' } }), {});
}

const FILTROS = [
  { id: 'todos', titulo: 'Todos' },
  { id: 'a-receber', titulo: 'A receber' },
  { id: 'entrega-pendente', titulo: 'Entrega pendente' },
];

export default function Vendas({ dados }) {
  const { vendas, adicionarVenda, atualizarVenda, removerVenda, tiposEmbalagem, atualizarTipoEmbalagem } = dados;
  const [form, setForm] = useState(VENDA_VAZIA);
  const [itens, setItens] = useState({});
  const [filtro, setFiltro] = useState('todos');
  const [editandoPreco, setEditandoPreco] = useState(null); // id do tipo que está sendo editado
  const [novoPreco, setNovoPreco] = useState('');

  const quantidade = Number(form.quantidade) || 0;
  const valorUnitario = Number(form.valorUnitario) || 0;

  // Total para produto ovos: soma dos itens de cartela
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
      // Ao trocar produto, reseta itens de cartela
      if (nome === 'produto' && valor !== 'ovos') setItens({});
      if (nome === 'produto' && valor === 'ovos') setItens(itensVazios(tiposEmbalagem));
      return novo;
    });
  }

  function campoItem(tipoId, campo, valor) {
    setItens((prev) => ({ ...prev, [tipoId]: { ...prev[tipoId], [campo]: valor } }));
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

    if (form.produto === 'ovos') {
      if (!temItensOvos) {
        alert('Informe a quantidade de pelo menos um tipo de cartela.');
        return;
      }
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
      } catch (err) {
        alert(err.message);
      }
    } else {
      if (total <= 0) {
        alert('Informe a quantidade e o valor para calcular o total da venda.');
        return;
      }
      try {
        await adicionarVenda({
          cliente: form.cliente.trim() || 'Não informado',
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
      } catch (err) {
        alert(err.message);
      }
    }
  }

  async function alterarStatus(id, alteracoes) {
    try { await atualizarVenda(id, alteracoes); } catch (e) { alert(e.message); }
  }

  async function excluir(id) {
    if (!confirm('Excluir esta venda?')) return;
    try { await removerVenda(id); } catch (e) { alert(e.message); }
  }

  const listaFiltrada = useMemo(() => {
    if (filtro === 'a-receber') return vendas.filter((v) => v.statusPagamento === 'pendente');
    if (filtro === 'entrega-pendente') return vendas.filter((v) => v.statusEntrega === 'pendente');
    return vendas;
  }, [vendas, filtro]);

  const hoje = hojeISO();

  return (
    <div>
      {/* ── Tabela de preços (visível e editável por qualquer usuário) ── */}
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
                      type="number"
                      min="0"
                      step="0.01"
                      autoFocus
                      value={novoPreco}
                      onChange={(e) => setNovoPreco(e.target.value)}
                      style={{ width: 90 }}
                    />
                    <button className="botao-mini" onClick={() => salvarPreco(t.id)}>Salvar</button>
                    <button className="botao-mini botao-secundario" onClick={() => setEditandoPreco(null)}>Cancelar</button>
                  </span>
                ) : (
                  <span className="item-preco-valor">
                    {formatarMoeda(t.valor_padrao)}
                    <button
                      className="botao-mini botao-secundario"
                      onClick={() => { setEditandoPreco(t.id); setNovoPreco(String(t.valor_padrao)); }}
                    >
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
          <div className="campo">
            <label htmlFor="cliente">Cliente</label>
            <input
              id="cliente"
              type="text"
              placeholder="Nome do cliente (opcional)"
              value={form.cliente}
              onChange={(e) => campo('cliente', e.target.value)}
            />
          </div>

          <div className="campo">
            <label htmlFor="produto">Produto</label>
            <select id="produto" value={form.produto} onChange={(e) => campo('produto', e.target.value)}>
              {PRODUTOS.map((p) => (
                <option key={p.id} value={p.id}>{p.emoji} {p.nome}</option>
              ))}
            </select>
          </div>

          {form.produto === 'outro' && (
            <div className="campo">
              <label htmlFor="descricaoProduto">Qual produto?</label>
              <input
                id="descricaoProduto"
                type="text"
                placeholder="Descreva o produto"
                value={form.descricaoProduto}
                onChange={(e) => campo('descricaoProduto', e.target.value)}
              />
            </div>
          )}

          {/* ── Interface de cartelas (apenas para ovos) ── */}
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
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          value={item.quantidade}
                          onChange={(e) => campoItem(t.id, 'quantidade', e.target.value)}
                        />
                      </div>
                      {qtd > 0 && (
                        <div className="campo">
                          <label>Desconto (R$)</label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0,00"
                            value={item.descontoValor}
                            onChange={(e) => campoItem(t.id, 'descontoValor', e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                    {qtd > 0 && desconto > 0 && (
                      <div className="campo">
                        <label>Motivo do desconto</label>
                        <input
                          type="text"
                          placeholder="Ex: cliente fiel"
                          value={item.motivoDesconto}
                          onChange={(e) => campoItem(t.id, 'motivoDesconto', e.target.value)}
                        />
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

          {/* ── Interface legada (outros produtos) ── */}
          {form.produto !== 'ovos' && (
            <div className="campo-linha">
              <div className="campo">
                <label htmlFor="quantidade">Quantidade</label>
                <input
                  id="quantidade"
                  type="number"
                  min="0"
                  step="1"
                  value={form.quantidade}
                  onChange={(e) => campo('quantidade', e.target.value)}
                />
              </div>
              <div className="campo">
                <label htmlFor="valorUnitario">Valor unitário (R$)</label>
                <input
                  id="valorUnitario"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={form.valorUnitario}
                  onChange={(e) => campo('valorUnitario', e.target.value)}
                />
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
              <button type="button" className={`opcao-botao ${form.formaPagamento === 'avista' ? 'selecionada' : ''}`} onClick={() => campo('formaPagamento', 'avista')}>À vista</button>
              <button type="button" className={`opcao-botao ${form.formaPagamento === 'prazo' ? 'selecionada' : ''}`} onClick={() => campo('formaPagamento', 'prazo')}>A prazo</button>
            </div>
          </div>

          {form.formaPagamento === 'prazo' && (
            <div className="campo">
              <label htmlFor="dataVencimento">Data prevista para pagamento</label>
              <input id="dataVencimento" type="date" value={form.dataVencimento} onChange={(e) => campo('dataVencimento', e.target.value)} />
            </div>
          )}

          <div className="campo">
            <label>Entrega</label>
            <div className="opcoes">
              <button type="button" className={`opcao-botao ${form.statusEntrega === 'entregue' ? 'selecionada' : ''}`} onClick={() => campo('statusEntrega', 'entregue')}>Já entregue</button>
              <button type="button" className={`opcao-botao ${form.statusEntrega === 'pendente' ? 'selecionada' : ''}`} onClick={() => campo('statusEntrega', 'pendente')}>Pendente de entrega</button>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="observacoes">Observações</label>
            <textarea id="observacoes" rows="2" placeholder="Ex: combinar entrega na sexta-feira" value={form.observacoes} onChange={(e) => campo('observacoes', e.target.value)} />
          </div>

          <button type="submit" className="botao">Salvar venda</button>
        </form>
      </div>

      {/* ── Lista de vendas ── */}
      <div className="secao">
        <h2 className="secao-titulo">Vendas e pedidos</h2>
        <div className="filtros">
          {FILTROS.map((f) => (
            <button key={f.id} className={`filtro-chip ${filtro === f.id ? 'ativo' : ''}`} onClick={() => setFiltro(f.id)}>
              {f.titulo}
            </button>
          ))}
        </div>

        {listaFiltrada.length === 0 ? (
          <div className="vazio">Nenhuma venda encontrada por aqui.</div>
        ) : (
          <div className="lista">
            {listaFiltrada.map((v) => {
              const vencida = v.statusPagamento === 'pendente' && v.dataVencimento && v.dataVencimento < hoje;
              return (
                <div className="item" key={v.id}>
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
                          {nomeProduto(v.produto)}
                          {v.descricaoProduto ? ` (${v.descricaoProduto})` : ''}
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

                  <div className="item-acoes">
                    {v.statusPagamento === 'pendente' && (
                      <button onClick={() => alterarStatus(v.id, { statusPagamento: 'pago' })}>Marcar como pago</button>
                    )}
                    {v.statusEntrega === 'pendente' && (
                      <button onClick={() => alterarStatus(v.id, { statusEntrega: 'entregue' })}>Marcar como entregue</button>
                    )}
                    <button onClick={() => excluir(v.id)}>Excluir</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
