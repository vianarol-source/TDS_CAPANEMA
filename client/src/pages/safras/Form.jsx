import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client.js';
import { useItem, useCreate, useUpdate, useRemove } from '../../hooks/useResource.js';
import { toInputDate, formatMoney, formatNumber } from '../../lib/format.js';
import StatCard from '../../components/StatCard.jsx';

const VAZIO = { nome: '', dataInicio: '', dataFim: '', observacoes: '' };

export default function SafraForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('safras', id);
  const create = useCreate('safras');
  const update = useUpdate('safras');
  const remove = useRemove('safras');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  const { data: resumo } = useQuery({
    queryKey: ['safra-resumo', id],
    queryFn: async () => (await api.get(`/safras/${id}/resumo`)).data,
    enabled: isEdit,
  });

  useEffect(() => {
    if (existente) {
      setForm({ ...VAZIO, ...existente, dataInicio: toInputDate(existente.dataInicio), dataFim: toInputDate(existente.dataFim) });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = { ...form, dataFim: form.dataFim || null };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else await create.mutateAsync(payload);
      navigate('/safras');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover esta safra para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/safras');
  }

  return (
    <div>
      {isEdit && resumo && (
        <div className="stat-grid">
          <StatCard label="Alqueires totais" value={formatNumber(resumo.alqueiresTotais)} />
          <StatCard label="Faturado" value={formatMoney(resumo.faturado)} />
          <StatCard label="Recebido" value={formatMoney(resumo.recebido)} tone="positivo" />
          <StatCard label="A receber" value={formatMoney(resumo.aReceber)} />
          <StatCard label="Despesas" value={formatMoney(resumo.despesas)} tone="negativo" />
          <StatCard label="Resultado líquido" value={formatMoney(resumo.resultadoLiquido)} tone={resumo.resultadoLiquido >= 0 ? 'positivo' : 'negativo'} />
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nome *</label>
          <input required value={form.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Ex: Safra de soja 2026" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Data início *</label>
            <input required type="date" value={form.dataInicio} onChange={(e) => set('dataInicio', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Data fim</label>
            <input type="date" value={form.dataFim || ''} onChange={(e) => set('dataFim', e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Observações</label>
          <textarea value={form.observacoes || ''} onChange={(e) => set('observacoes', e.target.value)} />
        </div>

        {erro && <p className="error-text">{erro}</p>}

        <button className="btn btn-primary" type="submit">Salvar</button>
        {isEdit && (
          <button type="button" className="btn btn-danger" style={{ marginTop: 8 }} onClick={handleDelete}>
            Mover para lixeira
          </button>
        )}
      </form>
    </div>
  );
}
