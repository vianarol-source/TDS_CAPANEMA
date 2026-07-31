import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useList } from '../../hooks/useResource.js';
import { formatMoney, formatNumber, formatDate } from '../../lib/format.js';
import { label } from '../../lib/labels.js';

const ABAS = ['saldos', 'resumo', 'vendas', 'locais'];

export default function EstoquePainel() {
  const [aba, setAba] = useState('saldos');

  const { data: saldos } = useQuery({ queryKey: ['estoque-saldos'], queryFn: async () => (await api.get('/estoque/saldos')).data, enabled: aba === 'saldos' });
  const { data: resumo } = useQuery({ queryKey: ['estoque-resumo'], queryFn: async () => (await api.get('/estoque/resumo')).data, enabled: aba === 'resumo' });
  const { data: vendas } = useList('estoque/vendas', {});
  const { data: locais } = useList('locais-armazenagem');

  return (
    <div>
      <div className="tabs">
        <button className={aba === 'saldos' ? 'active' : ''} onClick={() => setAba('saldos')}>Saldos</button>
        <button className={aba === 'resumo' ? 'active' : ''} onClick={() => setAba('resumo')}>Resumo</button>
        <button className={aba === 'vendas' ? 'active' : ''} onClick={() => setAba('vendas')}>Vendas</button>
        <button className={aba === 'locais' ? 'active' : ''} onClick={() => setAba('locais')}>Locais</button>
      </div>

      {aba === 'saldos' && (
        <div className="card">
          {saldos?.length === 0 && <p className="empty-state">Nenhuma movimentação de estoque ainda.</p>}
          {saldos?.map((s) => (
            <div className="list-item" key={`${s.localId}-${s.tipoGrao}`}>
              <div>
                <div className="principal">{label(s.tipoGrao)}</div>
                <div className="secundario">{s.local.nome}</div>
              </div>
              <div className="valor">{formatNumber(s.saldo, 1)}</div>
            </div>
          ))}
        </div>
      )}

      {aba === 'resumo' && (
        <div className="card">
          {resumo?.length === 0 && <p className="empty-state">Sem dados de estoque ainda.</p>}
          {resumo?.map((r) => (
            <div key={r.tipoGrao} className="list-item" style={{ display: 'block' }}>
              <div className="principal">{label(r.tipoGrao)}</div>
              <div className="secundario">
                Em estoque: {formatNumber(r.emEstoque, 1)} · Vendido: {formatNumber(r.totalVendido, 1)} · Total vendas: {formatMoney(r.valorTotalVendas)}
              </div>
            </div>
          ))}
        </div>
      )}

      {aba === 'vendas' && (
        <>
          <div className="card">
            {vendas?.length === 0 && <p className="empty-state">Nenhuma venda de grão registrada.</p>}
            {vendas?.map((v) => (
              <Link key={v.id} to={`/estoque/vendas/${v.id}`} className="list-item">
                <div>
                  <div className="principal">{label(v.tipoGrao)} · {v.local?.nome}</div>
                  <div className="secundario">{formatDate(v.data)} · {formatNumber(v.quantidade, 1)} {label(v.unidadeMedida)}</div>
                </div>
                <div className="valor">{formatMoney(v.valorTotal)}</div>
              </Link>
            ))}
          </div>
          <Link to="/estoque/vendas/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
        </>
      )}

      {aba === 'locais' && (
        <>
          <div className="card">
            {locais?.length === 0 && <p className="empty-state">Nenhum local de armazenagem cadastrado.</p>}
            {locais?.map((l) => (
              <Link key={l.id} to={`/estoque/locais/${l.id}`} className="list-item">
                <div className="principal">{l.nome}</div>
              </Link>
            ))}
          </div>
          <Link to="/estoque/locais/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
        </>
      )}
    </div>
  );
}
