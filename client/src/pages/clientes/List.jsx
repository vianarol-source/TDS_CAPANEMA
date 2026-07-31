import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import { label } from '../../lib/labels.js';

export default function ClientesList() {
  const [q, setQ] = useState('');
  const { data, isLoading } = useList('clientes', q ? { q } : {});

  return (
    <div>
      <div className="filters-bar">
        <input placeholder="Buscar cliente, propriedade, CPF/CNPJ..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%' }} />
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhum cliente cadastrado.</p>}
        {data?.map((c) => (
          <Link key={c.id} to={`/clientes/${c.id}`} className="list-item">
            <div>
              <div className="principal">{c.nome}</div>
              <div className="secundario">
                {c.propriedadeLocalidade || c.cidade || '—'}
                {c.formaPagamentoCombinada ? ` · ${label(c.formaPagamentoCombinada)}` : ''}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Link to="/clientes/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
