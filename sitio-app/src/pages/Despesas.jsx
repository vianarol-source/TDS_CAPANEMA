import { useMemo, useState } from 'react';
import { CATEGORIAS_DESPESA, formatarMoeda, formatarData, hojeISO, mesAtual } from '../data.js';

const DESPESA_VAZIA = { data: hojeISO(), categoria: CATEGORIAS_DESPESA[0], descricao: '', valor: '' };

export default function Despesas({ dados }) {
  const { despesas, adicionarDespesa, removerDespesa } = dados;
  const [form, setForm] = useState(DESPESA_VAZIA);
  const [mes, setMes] = useState(mesAtual());

  function campo(nome, valor) { setForm((f) => ({ ...f, [nome]: valor })); }

  async function enviar(e) {
    e.preventDefault();
    const valor = Number(form.valor);
    if (!valor || valor <= 0) { alert('Informe um valor maior que zero para a despesa.'); return; }
    try {
      await adicionarDespesa({ data: form.data, categoria: form.categoria, descricao: form.descricao.trim(), valor });
      setForm({ ...DESPESA_VAZIA, data: form.data });
    } catch (e) { alert(e.message); }
  }

  async function excluir(id) {
    if (!confirm('Excluir esta despesa?')) return;
    try { await removerDespesa(id); } catch (e) { alert(e.message); }
  }

  const despesasDoMes = useMemo(
    () => despesas.filter((d) => d.data.startsWith(mes)).sort((a, b) => (a.data < b.data ? 1 : -1)),
    [despesas, mes]
  );
  const totalMes = despesasDoMes.reduce((soma, d) => soma + d.valor, 0);

  return (
    <div>
      <div className="secao">
        <h2 className="secao-titulo">Nova despesa</h2>
        <p className="ajuda">
          Registre aqui tudo o que o sítio gasta: ração, embalagens, transporte, manutenção, etc.
        </p>
        <form className="form" onSubmit={enviar}>
          <div className="campo">
            <label htmlFor="data-despesa">Data</label>
            <input id="data-despesa" type="date" value={form.data} onChange={(e) => campo('data', e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="categoria">Categoria</label>
            <select id="categoria" value={form.categoria} onChange={(e) => campo('categoria', e.target.value)}>
              {CATEGORIAS_DESPESA.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="descricao">Descrição</label>
            <input id="descricao" type="text" placeholder="Ex: saco de ração 25kg" value={form.descricao} onChange={(e) => campo('descricao', e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="valor-despesa">Valor (R$)</label>
            <input id="valor-despesa" type="number" min="0" step="0.01" placeholder="0,00" value={form.valor} onChange={(e) => campo('valor', e.target.value)} />
          </div>
          <button type="submit" className="botao">Salvar despesa</button>
        </form>
      </div>

      <div className="secao">
        <h2 className="secao-titulo">Despesas do mês</h2>
        <p className="ajuda">Escolha o mês para ver o que foi gasto.</p>
        <div className="campo" style={{ marginBottom: 12 }}>
          <label htmlFor="mes-despesa">Mês</label>
          <input id="mes-despesa" type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </div>
        <div className="cartao" style={{ marginBottom: 16 }}>
          <div className="cartao-rotulo">💸 Total do mês</div>
          <div className="cartao-valor negativo">{formatarMoeda(totalMes)}</div>
        </div>
        {despesasDoMes.length === 0 ? (
          <div className="vazio">Nenhuma despesa neste mês.</div>
        ) : (
          <div className="lista">
            {despesasDoMes.map((d) => (
              <div className="item" key={d.id}>
                <div className="item-topo">
                  <div>
                    <div className="item-titulo">{d.descricao || d.categoria}</div>
                    <div className="item-sub">{d.categoria} · {formatarData(d.data)}</div>
                  </div>
                  <div className="item-valor negativo">{formatarMoeda(d.valor)}</div>
                </div>
                <div className="item-acoes">
                  <button onClick={() => excluir(d.id)}>Excluir</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
