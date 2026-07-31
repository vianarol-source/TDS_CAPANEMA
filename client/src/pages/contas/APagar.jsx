import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';
import Badge from '../../components/Badge.jsx';
import FinanceiroTabs from '../../components/FinanceiroTabs.jsx';
import { formatMoney, formatDate } from '../../lib/format.js';
import { label } from '../../lib/labels.js';

export default function ContasAPagar() {
  const { data, isLoading } = useQuery({
    queryKey: ['contas-a-pagar'],
    queryFn: async () => (await api.get('/contas/a-pagar')).data,
  });

  return (
    <div>
      <FinanceiroTabs />
      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhuma conta a pagar pendente.</p>}
        {data?.map((d) => (
          <Link key={d.id} to={`/despesas/${d.id}`} className="list-item">
            <div>
              <div className="principal">{d.fornecedor || d.descricao}</div>
              <div className="secundario">
                Vence {formatDate(d.vencimento)} · <Badge value={d.destaque} />
                {d.diasEmAtraso > 0 ? ` · ${d.diasEmAtraso}d atraso` : ''}
                {d.situacao === 'PARCIALMENTE_PAGA' ? ' · ' : ''}
                {d.situacao === 'PARCIALMENTE_PAGA' && <Badge value={d.situacao} />}
              </div>
            </div>
            <div className="valor">{formatMoney(d.valorTotal)}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
