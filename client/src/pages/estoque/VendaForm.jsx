import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove, useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import { label } from '../../lib/labels.js';
import { toInputDate } from '../../lib/format.js';

const VAZIO = {
  data: '', localId: '', tipoGrao: 'SOJA', quantidade: '', unidadeMedida: 'SACA',
  valorPorUnidade: '', valorTotal: '', observacoes: '', safraId: '',
};

export default function VendaForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('estoque/vendas', id);
  const { data: locais } = useList('locais-armazenagem');
  const { data: safras } = useList('safras');
  const { data: enums } = useEnums();
  const create = useCreate('estoque/vendas');
  const update = useUpdate('estoque/vendas');
  const remove = useRemove('estoque/vendas');
  const [form, setForm] = useState(VAZIO);
  const [totalManual, setTotalManual] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (existente) {
      setForm({ ...VAZIO, ...existente, data: toInputDate(existente.data), safraId: existente.safraId || '' });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  const valorCalculado = (Number(form.quantidade) || 0) * (Number(form.valorPorUnidade) || 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = { ...form, safraId: form.safraId || null, valorTotal: totalManual ? form.valorTotal : String(valorCalculado) };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else await create.mutateAsync(payload);
      navigate('/estoque');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover esta venda para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/estoque');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Data *</label>
          <input required type="date" value={form.data} onChange={(e) => set('data', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Local de armazenagem *</label>
          <select required value={form.localId} onChange={(e) => set('localId', e.target.value)}>
            <option value="">Selecione...</option>
            {locais?.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Tipo de grão *</label>
          <select required value={form.tipoGrao} onChange={(e) => set('tipoGrao', e.target.value)}>
            {enums?.TIPO_COLHEITA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Unidade *</label>
          <select required value={form.unidadeMedida} onChange={(e) => set('unidadeMedida', e.target.value)}>
            {enums?.UNIDADE_MEDIDA_GRAO.map((u) => <option key={u} value={u}>{label(u)}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Quantidade *</label>
          <input required type="number" step="0.001" value={form.quantidade} onChange={(e) => set('quantidade', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Valor por unidade *</label>
          <input required type="number" step="0.01" value={form.valorPorUnidade} onChange={(e) => set('valorPorUnidade', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>
          <input type="checkbox" style={{ width: 'auto', marginRight: 6 }} checked={totalManual} onChange={(e) => setTotalManual(e.target.checked)} />
          Editar valor total manualmente
        </label>
        {totalManual ? (
          <input type="number" step="0.01" value={form.valorTotal} onChange={(e) => set('valorTotal', e.target.value)} />
        ) : (
          <input disabled value={valorCalculado.toFixed(2)} />
        )}
      </div>
      <div className="form-group">
        <label>Safra</label>
        <select value={form.safraId} onChange={(e) => set('safraId', e.target.value)}>
          <option value="">—</option>
          {safras?.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
        </select>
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
  );
}
