import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import { formatDate } from '../../lib/format.js';

export default function SafrasList() {
  const { data, isLoading } = useList('safras');

  return (
    <div>
      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhuma safra cadastrada.</p>}
        {data?.map((s) => (
          <Link key={s.id} to={`/safras/${s.id}`} className="list-item">
            <div>
              <div className="principal">{s.nome}</div>
              <div className="secundario">{formatDate(s.dataInicio)} — {s.dataFim ? formatDate(s.dataFim) : 'em andamento'}</div>
            </div>
          </Link>
        ))}
      </div>
      <Link to="/safras/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
