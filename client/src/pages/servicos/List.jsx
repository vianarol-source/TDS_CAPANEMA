import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import Badge from '../../components/Badge.jsx';
import { formatMoney, formatDate, formatNumber } from '../../lib/format.js';
import { label } from '../../lib/labels.js';

export default function ServicosList() {
  const [tipoColheita, setTipoColheita] = useState('');
  const [q, setQ] = useState('');
  const { data: enums } = useEnums();
  const { data, isLoading } = useList('servicos', { tipoColheita: tipoColheita || undefined, q: q || undefined });

  return (
    <div>
      <div className="filters-bar">
        <input placeholder="Buscar por cliente, local..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={tipoColheita} onChange={(e) => setTipoColheita(e.target.value)}>
          <option value="">Todas as culturas</option>
          {enums?.TIPO_COLHEITA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
        </select>
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhum serviço cadastrado.</p>}
        {data?.map((s) => (
          <Link key={s.id} to={`/servicos/${s.id}`} className="list-item">
            <div>
              <div className="principal">{label(s.tipoColheita)} · {s.cliente?.nome}</div>
              <div className="secundario">
                {formatDate(s.dataInicio)} · {formatNumber(s.alqueiresColhidos)} alq. · <Badge value={s.situacaoRecebimento} />
              </div>
            </div>
            <div className="valor">{formatMoney(s.valorTotal)}</div>
          </Link>
        ))}
      </div>

      <Link to="/servicos/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
