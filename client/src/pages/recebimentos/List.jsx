import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import Badge from '../../components/Badge.jsx';
import { formatMoney, formatDate } from '../../lib/format.js';
import FinanceiroTabs from '../../components/FinanceiroTabs.jsx';

export default function RecebimentosList() {
  const [q, setQ] = useState('');
  const { data, isLoading } = useList('recebimentos', { q: q || undefined });

  return (
    <div>
      <FinanceiroTabs />
      <div className="filters-bar">
        <input placeholder="Buscar por cliente, observações..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%' }} />
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhum recebimento cadastrado.</p>}
        {data?.map((r) => (
          <Link key={r.id} to={`/recebimentos/${r.id}`} className="list-item">
            <div>
              <div className="principal">{r.cliente?.nome}</div>
              <div className="secundario">{formatDate(r.data)} · <Badge value={r.situacao} /></div>
            </div>
            <div className="valor">{formatMoney(r.valorRecebido)}</div>
          </Link>
        ))}
      </div>

      <Link to="/recebimentos/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
