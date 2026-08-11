import { useMemo, useState } from 'react';
import { formatarMoeda, mesAtual, nomeProduto, PRODUTOS } from '../data.js';

export default function Resumo({ dados }) {
  const { vendas, despesas } = dados;
  const [mes, setMes] = useState(mesAtual());

  const resumo = useMemo(() => {
    const vendasDoMes = vendas.filter((v) => v.data.startsWith(mes));
    const despesasDoMes = despesas.filter((d) => d.data.startsWith(mes));

    const recebidoNoMes = vendasDoMes
      .filter((v) => v.statusPagamento === 'pago')
      .reduce((s, v) => s + v.valorTotal, 0);

    const gastoNoMes = despesasDoMes.reduce((s, d) => s + d.valor, 0);

    const aReceber = vendas
      .filter((v) => v.statusPagamento === 'pendente')
      .reduce((s, v) => s + v.valorTotal, 0);

    const qtdAReceber = vendas.filter((v) => v.statusPagamento === 'pendente').length;
    const pedidosPendentes = vendas.filter((v) => v.statusEntrega === 'pendente').length;

    const porProduto = {};
    for (const v of vendasDoMes) {
      const key = v.produto;
      if (!porProduto[key]) porProduto[key] = { quantidade: 0, total: 0 };
      porProduto[key].quantidade += v.quantidade;
      porProduto[key].total += v.valorTotal;
    }

    return { recebidoNoMes, gastoNoMes, saldo: recebidoNoMes - gastoNoMes, aReceber, qtdAReceber, pedidosPendentes, porProduto };
  }, [vendas, despesas, mes]);

  return (
    <div>
      <div className="secao">
        <h2 className="secao-titulo">Resumo mensal</h2>
        <div className="campo" style={{ marginBottom: 16 }}>
          <label htmlFor="mes-resumo">Mês</label>
          <input id="mes-resumo" type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </div>

        <div className="grade-cartoes">
          <div className="cartao">
            <div className="cartao-rotulo">💰 Recebido no mês</div>
            <div className="cartao-valor positivo">{formatarMoeda(resumo.recebidoNoMes)}</div>
            <div className="cartao-sub">Vendas já pagas</div>
          </div>
          <div className="cartao">
            <div className="cartao-rotulo">💸 Gasto no mês</div>
            <div className="cartao-valor negativo">{formatarMoeda(resumo.gastoNoMes)}</div>
            <div className="cartao-sub">Total de despesas</div>
          </div>
          <div className="cartao">
            <div className="cartao-rotulo">📊 Saldo</div>
            <div className={`cartao-valor ${resumo.saldo >= 0 ? 'positivo' : 'negativo'}`}>
              {formatarMoeda(resumo.saldo)}
            </div>
            <div className="cartao-sub">Recebido menos despesas</div>
          </div>
          <div className="cartao">
            <div className="cartao-rotulo">⏳ A receber</div>
            <div className="cartao-valor alerta">{formatarMoeda(resumo.aReceber)}</div>
            <div className="cartao-sub">{resumo.qtdAReceber} venda(s) pendente(s)</div>
          </div>
          {resumo.pedidosPendentes > 0 && (
            <div className="cartao">
              <div className="cartao-rotulo">📦 Pedidos pendentes</div>
              <div className="cartao-valor alerta">{resumo.pedidosPendentes}</div>
              <div className="cartao-sub">Entregas a fazer</div>
            </div>
          )}
        </div>
      </div>

      <div className="secao">
        <h2 className="secao-titulo">Vendas por produto</h2>
        {Object.keys(resumo.porProduto).length === 0 ? (
          <div className="vazio">Nenhuma venda neste mês.</div>
        ) : (
          <table className="tabela">
            <thead>
              <tr><th>Produto</th><th>Qtd</th><th>Total</th></tr>
            </thead>
            <tbody>
              {Object.entries(resumo.porProduto).map(([id, v]) => (
                <tr key={id}>
                  <td>{nomeProduto(id)}</td>
                  <td>{v.quantidade}</td>
                  <td>{formatarMoeda(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
