import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import Badge from '../../components/Badge.jsx';
import { formatMoney, formatDate } from '../../lib/format.js';

export default function ManutencoesList() {
  const { data, isLoading } = useList('manutencoes');

  return (
    <div>
      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhuma manutenção registrada.</p>}
        {data?.map((m) => (
          <Link key={m.id} to={`/manutencoes/${m.id}`} className="list-item">
            <div>
              <div className="principal">{m.tipoManutencao} · {m.pecaServico}</div>
              <div className="secundario">{formatDate(m.data)} · <Badge value={m.despesa?.situacao} /></div>
            </div>
            <div className="valor">{formatMoney(m.valor)}</div>
          </Link>
        ))}
      </div>
      <Link to="/manutencoes/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
