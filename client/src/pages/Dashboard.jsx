import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { useList } from '../hooks/useResource.js';
import StatCard from '../components/StatCard.jsx';
import { formatMoney, formatNumber } from '../lib/format.js';
import { label } from '../lib/labels.js';

const PERIODOS = [
  { value: 'mes_atual', label: 'Mês atual' },
  { value: 'mes_anterior', label: 'Mês anterior' },
  { value: 'ano_atual', label: 'Ano completo' },
  { value: 'custom', label: 'Período customizado' },
  { value: 'safra', label: 'Safra completa' },
];

export default function Dashboard() {
  const [periodo, setPeriodo] = useState('mes_atual');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [safraId, setSafraId] = useState('');

  const { data: safras } = useList('safras');

  const params = periodo === 'safra'
    ? { safraId: safraId || undefined }
    : periodo === 'custom'
      ? { periodo: 'custom', dataInicio, dataFim }
      : { periodo };

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', params],
    queryFn: async () => (await api.get('/dashboard', { params })).data,
    enabled: periodo !== 'custom' || (!!dataInicio && !!dataFim),
  });

  return (
    <div>
      <div className="filters-bar">
        <select value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
          {PERIODOS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        {periodo === 'custom' && (
          <>
            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </>
        )}
        {periodo === 'safra' && (
          <select value={safraId} onChange={(e) => setSafraId(e.target.value)}>
            <option value="">Selecione a safra</option>
            {safras?.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        )}
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}

      {data && (
        <>
          <div className="stat-grid">
            <StatCard label="Total recebido" value={formatMoney(data.totalRecebido)} tone="positivo" />
            <StatCard label="Total despesas" value={formatMoney(data.totalDespesas)} tone="negativo" />
            <StatCard label="Saldo" value={formatMoney(data.saldo)} tone={data.saldo >= 0 ? 'positivo' : 'negativo'} />
            <StatCard label="A receber" value={formatMoney(data.valoresAReceber)} />
            <StatCard label="Contas a pagar pendentes" value={formatMoney(data.contasAPagarPendentes)} />
            <StatCard label="Alqueires colhidos" value={formatNumber(data.alqueiresColhidos)} />
          </div>

          <div className="section-title">Resultado por tipo de colheita</div>
          {data.resultadoPorTipoColheita.length === 0 && (
            <p className="empty-state">Nenhum lançamento no período selecionado.</p>
          )}
          {data.resultadoPorTipoColheita.map((r) => (
            <div className="card" key={r.tipoColheita}>
              <div className="list-item" style={{ padding: 0, border: 'none' }}>
                <div>
                  <div className="principal">{label(r.tipoColheita)}</div>
                  <div className="secundario">{formatNumber(r.alqueires)} alqueires · {r.quantidadeServicos} serviço(s)</div>
                </div>
                <div className="valor" style={{ color: r.resultado >= 0 ? 'var(--verde)' : 'var(--vermelho)' }}>
                  {formatMoney(r.resultado)}
                </div>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
