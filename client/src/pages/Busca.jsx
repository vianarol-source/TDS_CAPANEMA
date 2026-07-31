import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { formatMoney, formatDate } from '../lib/format.js';
import { label } from '../lib/labels.js';

const ROTA_POR_TIPO = {
  cliente: '/clientes', despesa: '/despesas', servico: '/servicos', recebimento: '/recebimentos', manutencao: '/manutencoes',
};

export default function Busca() {
  const [q, setQ] = useState('');
  const { data, isFetching } = useQuery({
    queryKey: ['busca', q],
    queryFn: async () => (await api.get('/busca', { params: { q } })).data,
    enabled: q.trim().length >= 2,
  });

  return (
    <div>
      <div className="form-group">
        <input
          autoFocus
          placeholder="Buscar cliente, fornecedor, nota, safra..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {isFetching && <div className="spinner">Buscando...</div>}

      {q.trim().length >= 2 && (
        <div className="card">
          {data?.length === 0 && <p className="empty-state">Nenhum resultado encontrado.</p>}
          {data?.map((r) => (
            <Link key={`${r.tipo}-${r.id}`} to={`${ROTA_POR_TIPO[r.tipo] || '/'}/${r.id}`} className="list-item">
              <div>
                <div className="principal">{r.titulo}</div>
                <div className="secundario">{label(r.tipo)}{r.subtitulo ? ` · ${r.subtitulo}` : ''}{r.data ? ` · ${formatDate(r.data)}` : ''}</div>
              </div>
              {r.valor !== undefined && <div className="valor">{formatMoney(r.valor)}</div>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
