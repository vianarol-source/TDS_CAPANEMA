import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove, useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import { label } from '../../lib/labels.js';
import { toInputDate } from '../../lib/format.js';
import DocumentosSection from '../../components/DocumentosSection.jsx';

const VAZIO = {
  data: '', tipoManutencao: '', pecaServico: '', fornecedor: '', notaFiscal: '',
  valor: '', observacoes: '', formaPagamento: 'DINHEIRO', situacao: 'PAGA', safraId: '',
};

export default function ManutencaoForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('manutencoes', id);
  const { data: safras } = useList('safras');
  const { data: enums } = useEnums();
  const create = useCreate('manutencoes');
  const update = useUpdate('manutencoes');
  const remove = useRemove('manutencoes');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (existente) {
      setForm({
        ...VAZIO,
        data: toInputDate(existente.data),
        tipoManutencao: existente.tipoManutencao,
        pecaServico: existente.pecaServico,
        fornecedor: existente.fornecedor || '',
        notaFiscal: existente.notaFiscal || '',
        valor: existente.valor,
        observacoes: existente.observacoes || '',
        formaPagamento: existente.despesa?.formaPagamento || 'DINHEIRO',
        situacao: existente.despesa?.situacao || 'PAGA',
        safraId: existente.despesa?.safraId || '',
      });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = { ...form, safraId: form.safraId || null };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else {
        const created = await create.mutateAsync(payload);
        navigate(`/manutencoes/${created.id}`);
        return;
      }
      navigate('/manutencoes');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover esta manutenção para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/manutencoes');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Data *</label>
          <input required type="date" value={form.data} onChange={(e) => set('data', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Valor *</label>
          <input required type="number" step="0.01" value={form.valor} onChange={(e) => set('valor', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Tipo de manutenção *</label>
          <input required value={form.tipoManutencao} onChange={(e) => set('tipoManutencao', e.target.value)} placeholder="Ex: Revisão preventiva" />
        </div>
        <div className="form-group">
          <label>Peça/Serviço *</label>
          <input required value={form.pecaServico} onChange={(e) => set('pecaServico', e.target.value)} placeholder="Ex: Correia esteira" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Fornecedor</label>
          <input value={form.fornecedor || ''} onChange={(e) => set('fornecedor', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Nº nota fiscal</label>
          <input value={form.notaFiscal || ''} onChange={(e) => set('notaFiscal', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Forma de pagamento *</label>
          <select required value={form.formaPagamento} onChange={(e) => set('formaPagamento', e.target.value)}>
            {enums?.FORMA_PAGAMENTO_DESPESA.map((f) => <option key={f} value={f}>{label(f)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Situação *</label>
          <select required value={form.situacao} onChange={(e) => set('situacao', e.target.value)}>
            {enums?.SITUACAO_DESPESA.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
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

      {isEdit && <DocumentosSection entidadeTipo="MANUTENCAO" entidadeId={id} />}
    </form>
  );
}
