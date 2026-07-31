import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Badge from '../../components/Badge.jsx';
import FinanceiroTabs from '../../components/FinanceiroTabs.jsx';
import { formatMoney, formatDate, formatNumber } from '../../lib/format.js';
import { label } from '../../lib/labels.js';

export default function ContasAReceber() {
  const { data, isLoading } = useQuery({
    queryKey: ['contas-a-receber'],
    queryFn: async () => (await api.get('/contas/a-receber')).data,
  });

  return (
    <div>
      <FinanceiroTabs />
      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhuma conta a receber pendente.</p>}
        {data?.map((s) => (
          <Link key={s.id} to={`/servicos/${s.id}`} className="list-item">
            <div>
              <div className="principal">{s.cliente?.nome} · {label(s.tipoColheita)}</div>
              <div className="secundario">
                {formatNumber(s.alqueiresColhidos)} alq. · Previsto {formatDate(s.dataPrevistaRecebimento)} · <Badge value={s.destaque} />
                {s.diasEmAtraso > 0 ? ` · ${s.diasEmAtraso}d atraso` : ''}
              </div>
            </div>
            <div className="valor">{formatMoney(s.valorPendente)}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
