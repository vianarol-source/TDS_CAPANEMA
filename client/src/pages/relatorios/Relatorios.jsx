import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import StatCard from '../../components/StatCard.jsx';
import { formatMoney, formatNumber } from '../../lib/format.js';
import { label } from '../../lib/labels.js';

const VISOES = [
  { value: 'geral', label: 'Geral', endpoint: 'geral' },
  { value: 'cultura', label: 'Por cultura', endpoint: 'por-cultura' },
  { value: 'cliente', label: 'Por cliente', endpoint: 'por-cliente' },
  { value: 'categoria', label: 'Por categoria', endpoint: 'por-categoria' },
];

export default function Relatorios() {
  const [visao, setVisao] = useState('geral');
  const [filtros, setFiltros] = useState({ periodo: '', mes: '', ano: '', safraId: '', tipoColheita: '', clienteId: '', categoria: '' });

  const { data: safras } = useList('safras');
  const { data: clientes } = useList('clientes');
  const { data: enums } = useEnums();

  const endpoint = VISOES.find((v) => v.value === visao).endpoint;
  const params = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v !== ''));

  const { data, isLoading } = useQuery({
    queryKey: ['relatorio', endpoint, params],
    queryFn: async () => (await api.get(`/relatorios/${endpoint}`, { params })).data,
  });

  function setFiltro(campo, valor) {
    setFiltros((f) => ({ ...f, [campo]: valor }));
  }

  return (
    <div>
      <div className="tabs">
        {VISOES.map((v) => (
          <button key={v.value} className={visao === v.value ? 'active' : ''} onClick={() => setVisao(v.value)}>{v.label}</button>
        ))}
      </div>

      <div className="filters-bar">
        <select value={filtros.safraId} onChange={(e) => setFiltro('safraId', e.target.value)}>
          <option value="">Todas as safras</option>
          {safras?.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
        </select>
        <input type="month" value={filtros.mes && filtros.ano ? `${filtros.ano}-${String(filtros.mes).padStart(2, '0')}` : ''} onChange={(e) => {
          const [ano, mes] = e.target.value.split('-');
          setFiltros((f) => ({ ...f, ano: ano || '', mes: mes ? Number(mes) : '' }));
        }} />
        {(visao === 'geral' || visao === 'cultura' || visao === 'cliente') && (
          <select value={filtros.tipoColheita} onChange={(e) => setFiltro('tipoColheita', e.target.value)}>
            <option value="">Toda cultura</option>
            {enums?.TIPO_COLHEITA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
        )}
        {visao === 'cliente' && (
          <select value={filtros.clienteId} onChange={(e) => setFiltro('clienteId', e.target.value)}>
            <option value="">Todos clientes</option>
            {clientes?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
        {visao === 'categoria' && (
          <select value={filtros.categoria} onChange={(e) => setFiltro('categoria', e.target.value)}>
            <option value="">Todas categorias</option>
            {enums?.CATEGORIA_DESPESA.map((c) => <option key={c} value={c}>{label(c)}</option>)}
          </select>
        )}
      </div>

      {isLoading && <div className="spinner">Carregando...</div>}

      {visao === 'geral' && data && (
        <div className="stat-grid">
          <StatCard label="Receitas" value={formatMoney(data.receitas)} tone="positivo" />
          <StatCard label="Despesas" value={formatMoney(data.despesas)} tone="negativo" />
          <StatCard label="Resultado" value={formatMoney(data.resultado)} tone={data.resultado >= 0 ? 'positivo' : 'negativo'} />
          <StatCard label="A receber" value={formatMoney(data.aReceber)} />
          <StatCard label="A pagar" value={formatMoney(data.aPagar)} />
          <StatCard label="Alqueires totais" value={formatNumber(data.alqueiresTotais)} />
          <StatCard label="Valor médio/alqueire" value={formatMoney(data.valorMedioPorAlqueire)} />
          <StatCard label="Custo médio/alqueire" value={formatMoney(data.custoMedioPorAlqueire)} />
          <StatCard label="Resultado médio/alqueire" value={formatMoney(data.resultadoMedioPorAlqueire)} />
        </div>
      )}

      {visao === 'cultura' && data && (
        <div className="card">
          {data.length === 0 && <p className="empty-state">Sem dados para os filtros selecionados.</p>}
          {data.map((l) => (
            <div key={l.tipoColheita} className="list-item" style={{ display: 'block' }}>
              <div className="principal">{label(l.tipoColheita)}</div>
              <div className="secundario">
                {formatNumber(l.alqueires)} alq. · Faturado {formatMoney(l.faturado)} · Recebido {formatMoney(l.recebido)} · Despesas {formatMoney(l.despesas)} · Resultado {formatMoney(l.resultado)}
              </div>
            </div>
          ))}
        </div>
      )}

      {visao === 'cliente' && data && (
        <div className="card">
          {data.length === 0 && <p className="empty-state">Sem dados para os filtros selecionados.</p>}
          {data.map((l) => (
            <div key={l.cliente.id} className="list-item" style={{ display: 'block' }}>
              <div className="principal">{l.cliente.nome}</div>
              <div className="secundario">
                {formatNumber(l.alqueires)} alq. · Faturado {formatMoney(l.faturado)} · Recebido {formatMoney(l.recebido)} · A receber {formatMoney(l.aReceber)} · {l.servicos.length} serviço(s)
              </div>
            </div>
          ))}
        </div>
      )}

      {visao === 'categoria' && data && (
        <div className="card">
          {data.length === 0 && <p className="empty-state">Sem dados para os filtros selecionados.</p>}
          {data.map((l) => (
            <div key={l.categoria} className="list-item">
              <div className="principal">{label(l.categoria)}</div>
              <div className="valor">{formatMoney(l.total)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
