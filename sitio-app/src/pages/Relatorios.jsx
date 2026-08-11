import { useMemo, useState } from 'react';
import { formatarMoeda, formatarData, mesAtual, nomeProduto, PRODUTOS } from '../data.js';

const ABAS_REL = [
  { id: 'dre', titulo: 'DRE' },
  { id: 'clientes', titulo: 'Clientes' },
  { id: 'produtos', titulo: 'Produtos' },
  { id: 'pendentes', titulo: 'Pendentes' },
];

export default function Relatorios({ dados }) {
  const { vendas, despesas } = dados;
  const [mes, setMes] = useState(mesAtual());
  const [aba, setAba] = useState('dre');
  const hoje = new Date().toISOString().slice(0, 10);

  const rel = useMemo(() => {
    const vendasMes = vendas.filter((v) => v.data.startsWith(mes));
    const despesasMes = despesas.filter((d) => d.data.startsWith(mes));

    // ── Receitas por produto ──
    const receitasPorProduto = {};
    let totalFaturado = 0;
    let totalRecebido = 0;
    let totalPendenteMes = 0;
    let totalDescontos = 0;

    for (const v of vendasMes) {
      const prod = v.produto || 'outro';
      if (!receitasPorProduto[prod]) receitasPorProduto[prod] = { faturado: 0, recebido: 0, pendente: 0, qtd: 0 };
      receitasPorProduto[prod].faturado += v.valorTotal;
      receitasPorProduto[prod].qtd += 1;
      if (v.statusPagamento === 'pago') {
        receitasPorProduto[prod].recebido += v.valorTotal;
        totalRecebido += v.valorTotal;
      } else {
        receitasPorProduto[prod].pendente += v.valorTotal;
        totalPendenteMes += v.valorTotal;
      }
      totalFaturado += v.valorTotal;

      // descontos em itens de ovos
      if (v.itens) {
        for (const i of v.itens) {
          totalDescontos += (i.descontoValor || 0) * i.quantidade;
        }
      }
    }

    // ── Despesas por categoria ──
    const despesasPorCat = {};
    let totalDespesas = 0;
    for (const d of despesasMes) {
      despesasPorCat[d.categoria] = (despesasPorCat[d.categoria] || 0) + d.valor;
      totalDespesas += d.valor;
    }

    // ── Ranking de clientes do mês ──
    const porCliente = {};
    for (const v of vendasMes) {
      const nome = v.cliente || 'Não informado';
      if (!porCliente[nome]) porCliente[nome] = { faturado: 0, recebido: 0, pendente: 0, qtd: 0 };
      porCliente[nome].faturado += v.valorTotal;
      porCliente[nome].qtd += 1;
      if (v.statusPagamento === 'pago') porCliente[nome].recebido += v.valorTotal;
      else porCliente[nome].pendente += v.valorTotal;
    }
    const rankingClientes = Object.entries(porCliente)
      .map(([nome, d]) => ({ nome, ...d }))
      .sort((a, b) => b.faturado - a.faturado);

    // ── Ranking de produtos do mês ──
    const rankingProdutos = Object.entries(receitasPorProduto)
      .map(([id, d]) => ({ id, label: nomeProduto(id), ...d }))
      .sort((a, b) => b.faturado - a.faturado);

    // ── Pendentes (todos os meses) ──
    const pendentes = vendas
      .filter((v) => v.statusPagamento === 'pendente')
      .sort((a, b) => (a.dataVencimento || '') < (b.dataVencimento || '') ? -1 : 1);

    return {
      totalFaturado, totalRecebido, totalPendenteMes, totalDespesas, totalDescontos,
      resultado: totalRecebido - totalDespesas,
      receitasPorProduto, despesasPorCat,
      rankingClientes, rankingProdutos, pendentes,
      nVendas: vendasMes.length, nDespesas: despesasMes.length,
    };
  }, [vendas, despesas, mes]);

  const labelMes = (() => {
    const [ano, m] = mes.split('-');
    return new Date(Number(ano), Number(m) - 1).toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
  })();

  return (
    <div>
      {/* ── Seletor de mês ── */}
      <div className="secao">
        <div className="campo" style={{ marginBottom: 0 }}>
          <label htmlFor="mes-relatorio">Período</label>
          <input id="mes-relatorio" type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </div>
      </div>

      {/* ── Sub-abas ── */}
      <div className="filtros" style={{ padding: '0.5rem 1rem', borderBottom: '1px solid var(--borda)' }}>
        {ABAS_REL.map((a) => (
          <button key={a.id}
            className={`filtro-chip ${aba === a.id ? 'ativo' : ''}`}
            onClick={() => setAba(a.id)}>
            {a.titulo}
            {a.id === 'pendentes' && rel.pendentes.length > 0 &&
              <span className="badge badge-laranja" style={{ marginLeft: 4 }}>{rel.pendentes.length}</span>}
          </button>
        ))}
      </div>

      {/* ── DRE ── */}
      {aba === 'dre' && (
        <div>
          <div className="secao">
            <h2 className="secao-titulo">DRE — {labelMes}</h2>
            <p className="ajuda">{rel.nVendas} venda(s) · {rel.nDespesas} despesa(s) no período</p>

            {/* Receitas */}
            <div className="dre-bloco">
              <div className="dre-cabecalho dre-receita">RECEITAS</div>
              {Object.keys(rel.receitasPorProduto).length === 0 ? (
                <div className="vazio" style={{ padding: '0.5rem 0' }}>Nenhuma venda neste mês.</div>
              ) : (
                <table className="tabela">
                  <thead>
                    <tr><th>Produto</th><th>Vendas</th><th>Recebido</th><th>A receber</th></tr>
                  </thead>
                  <tbody>
                    {rel.rankingProdutos.map(({ id, label, qtd, recebido, pendente }) => (
                      <tr key={id}>
                        <td>{label}</td>
                        <td style={{ textAlign: 'center' }}>{qtd}</td>
                        <td className="positivo">{formatarMoeda(recebido)}</td>
                        <td className={pendente > 0 ? 'alerta' : ''}>{pendente > 0 ? formatarMoeda(pendente) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ fontWeight: 700 }}>
                      <td>Total faturado</td>
                      <td></td>
                      <td className="positivo">{formatarMoeda(rel.totalRecebido)}</td>
                      <td className="alerta">{rel.totalPendenteMes > 0 ? formatarMoeda(rel.totalPendenteMes) : '—'}</td>
                    </tr>
                  </tfoot>
                </table>
              )}
              {rel.totalDescontos > 0 && (
                <div className="ajuda" style={{ marginTop: 4 }}>
                  Descontos concedidos: <strong className="alerta">{formatarMoeda(rel.totalDescontos)}</strong>
                </div>
              )}
            </div>

            {/* Despesas */}
            <div className="dre-bloco" style={{ marginTop: '1rem' }}>
              <div className="dre-cabecalho dre-despesa">DESPESAS</div>
              {Object.keys(rel.despesasPorCat).length === 0 ? (
                <div className="vazio" style={{ padding: '0.5rem 0' }}>Nenhuma despesa neste mês.</div>
              ) : (
                <table className="tabela">
                  <thead><tr><th>Categoria</th><th>Total</th></tr></thead>
                  <tbody>
                    {Object.entries(rel.despesasPorCat)
                      .sort(([, a], [, b]) => b - a)
                      .map(([cat, total]) => (
                        <tr key={cat}><td>{cat}</td><td className="negativo">{formatarMoeda(total)}</td></tr>
                      ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ fontWeight: 700 }}>
                      <td>Total despesas</td>
                      <td className="negativo">{formatarMoeda(rel.totalDespesas)}</td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>

            {/* Resultado */}
            <div className="dre-resultado">
              <span>Resultado do mês</span>
              <span className={rel.resultado >= 0 ? 'positivo' : 'negativo'} style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {formatarMoeda(rel.resultado)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Ranking de Clientes ── */}
      {aba === 'clientes' && (
        <div className="secao">
          <h2 className="secao-titulo">Clientes — {labelMes}</h2>
          {rel.rankingClientes.length === 0 ? (
            <div className="vazio">Nenhuma venda neste mês.</div>
          ) : (
            <table className="tabela">
              <thead>
                <tr><th>#</th><th>Cliente</th><th>Vendas</th><th>Recebido</th><th>Pendente</th></tr>
              </thead>
              <tbody>
                {rel.rankingClientes.map(({ nome, qtd, recebido, pendente }, i) => (
                  <tr key={nome}>
                    <td style={{ color: 'var(--texto-suave)', fontSize: '0.8rem' }}>{i + 1}º</td>
                    <td style={{ fontWeight: 600 }}>{nome}</td>
                    <td style={{ textAlign: 'center' }}>{qtd}</td>
                    <td className="positivo">{formatarMoeda(recebido)}</td>
                    <td className={pendente > 0 ? 'alerta' : 'texto-suave'}>
                      {pendente > 0 ? formatarMoeda(pendente) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Ranking de Produtos ── */}
      {aba === 'produtos' && (
        <div className="secao">
          <h2 className="secao-titulo">Produtos — {labelMes}</h2>
          {rel.rankingProdutos.length === 0 ? (
            <div className="vazio">Nenhuma venda neste mês.</div>
          ) : (
            <table className="tabela">
              <thead>
                <tr><th>#</th><th>Produto</th><th>Vendas</th><th>Faturado</th><th>% receita</th></tr>
              </thead>
              <tbody>
                {rel.rankingProdutos.map(({ id, label, qtd, faturado }, i) => (
                  <tr key={id}>
                    <td style={{ color: 'var(--texto-suave)', fontSize: '0.8rem' }}>{i + 1}º</td>
                    <td style={{ fontWeight: 600 }}>{label}</td>
                    <td style={{ textAlign: 'center' }}>{qtd}</td>
                    <td className="positivo">{formatarMoeda(faturado)}</td>
                    <td style={{ color: 'var(--texto-suave)' }}>
                      {rel.totalFaturado > 0 ? `${((faturado / rel.totalFaturado) * 100).toFixed(0)}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Pendentes ── */}
      {aba === 'pendentes' && (
        <div className="secao">
          <h2 className="secao-titulo">Vendas a prazo pendentes</h2>
          <p className="ajuda">Todos os clientes que ainda devem pagar, de qualquer mês.</p>
          {rel.pendentes.length === 0 ? (
            <div className="vazio">Nenhuma venda pendente. 🎉</div>
          ) : (
            <div className="lista">
              {rel.pendentes.map((v) => {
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
                    </div>
                    {v.observacoes && <div className="item-sub" style={{ marginTop: 8 }}>📝 {v.observacoes}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
