import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import Badge from '../../components/Badge.jsx';
import { formatMoney, formatDate } from '../../lib/format.js';
import { label } from '../../lib/labels.js';
import FinanceiroTabs from '../../components/FinanceiroTabs.jsx';

export default function DespesasList() {
  const [q, setQ] = useState('');
  const [categoria, setCategoria] = useState('');
  const [situacao, setSituacao] = useState('');
  const { data: enums } = useEnums();
  const { data, isLoading } = useList('despesas', {
    q: q || undefined, categoria: categoria || undefined, situacao: situacao || undefined,
  });

  return (
    <div>
      <FinanceiroTabs />
      <div className="filters-bar">
        <input placeholder="Buscar descrição, fornecedor, NF..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">Todas categorias</option>
          {enums?.CATEGORIA_DESPESA.map((c) => <option key={c} value={c}>{label(c)}</option>)}
        </select>
        <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
          <option value="">Todas situações</option>
          {enums?.SITUACAO_DESPESA.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Nenhuma despesa cadastrada.</p>}
        {data?.map((d) => (
          <Link key={d.id} to={`/despesas/${d.id}`} className="list-item">
            <div>
              <div className="principal">{d.descricao}</div>
              <div className="secundario">
                {formatDate(d.dataCompra)} · {label(d.categoria)} · <Badge value={d.situacao} />
              </div>
            </div>
            <div className="valor">{formatMoney(d.valorTotal)}</div>
          </Link>
        ))}
      </div>

      <Link to="/despesas/novo" className="fab" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</Link>
    </div>
  );
}
