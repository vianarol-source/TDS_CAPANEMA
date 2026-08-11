import { useMemo, useState } from 'react';
import { formatarMoeda, formatarData, mesAtual } from '../data.js';

export default function Relatorios({ dados }) {
  const { vendas, despesas } = dados;
  const [mes, setMes] = useState(mesAtual());
  const hoje = new Date().toISOString().slice(0, 10);

  const relatorio = useMemo(() => {
    const vendasDoMes = vendas.filter((v) => v.data.startsWith(mes));
    const despesasDoMes = despesas.filter((d) => d.data.startsWith(mes));

    const recebido = vendasDoMes.filter((v) => v.statusPagamento === 'pago').reduce((s, v) => s + v.valorTotal, 0);
    const gastos = despesasDoMes.reduce((s, d) => s + d.valor, 0);

    const porCategoria = {};
    for (const d of despesasDoMes) {
      porCategoria[d.categoria] = (porCategoria[d.categoria] || 0) + d.valor;
    }

    const pendentes = vendas
      .filter((v) => v.statusPagamento === 'pendente')
      .sort((a, b) => (a.dataVencimento || '') < (b.dataVencimento || '') ? -1 : 1);

    return { recebido, gastos, saldo: recebido - gastos, porCategoria, pendentes };
  }, [vendas, despesas, mes]);

  return (
    <div>
      <div className="secao">
        <h2 className="secao-titulo">Relatório do mês</h2>
        <div className="campo" style={{ marginBottom: 16 }}>
          <label htmlFor="mes-relatorio">Mês</label>
          <input id="mes-relatorio" type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </div>

        <table className="tabela">
          <tbody>
            <tr><td>Recebido (à vista + pago)</td><td className="positivo">{formatarMoeda(relatorio.recebido)}</td></tr>
            <tr><td>Total de despesas</td><td className="negativo">{formatarMoeda(relatorio.gastos)}</td></tr>
            <tr style={{ fontWeight: 'bold' }}>
              <td>Saldo do mês</td>
              <td className={relatorio.saldo >= 0 ? 'positivo' : 'negativo'}>{formatarMoeda(relatorio.saldo)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {Object.keys(relatorio.porCategoria).length > 0 && (
        <div className="secao">
          <h2 className="secao-titulo">Despesas por categoria</h2>
          <table className="tabela">
            <thead><tr><th>Categoria</th><th>Total</th></tr></thead>
            <tbody>
              {Object.entries(relatorio.porCategoria)
                .sort(([, a], [, b]) => b - a)
                .map(([cat, total]) => (
                  <tr key={cat}><td>{cat}</td><td className="negativo">{formatarMoeda(total)}</td></tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="secao">
        <h2 className="secao-titulo">Vendas a prazo pendentes</h2>
        <p className="ajuda">Todos os clientes que ainda devem pagar, de qualquer mês.</p>
        {relatorio.pendentes.length === 0 ? (
          <div className="vazio">Nenhuma venda pendente. 🎉</div>
        ) : (
          <div className="lista">
            {relatorio.pendentes.map((v) => {
              const vencida = v.dataVencimento && v.dataVencimento < hoje;
              return (
                <div className="item" key={v.id}>
                  <div className="item-topo">
                    <div>
                      <div className="item-titulo">{v.cliente}</div>
                      <div className="item-sub">{formatarData(v.data)}</div>
                    </div>
                    <div className="item-valor alerta">{formatarMoeda(v.valorTotal)}</div>
                  </div>
                  <div className="item-rodape">
                    {v.dataVencimento
                      ? <span className={`selo ${vencida ? 'selo-vermelho' : 'selo-laranja'}`}>
                          {vencida ? 'Vencida' : 'Vence'} em {formatarData(v.dataVencimento)}
                        </span>
                      : <span className="selo selo-laranja">Sem data definida</span>}
                    {vencida && <span className="selo selo-vermelho">Vencida</span>}
                  </div>
                  {v.observacoes && <div className="item-sub" style={{ marginTop: 8 }}>📝 {v.observacoes}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
