import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove, useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import { label } from '../../lib/labels.js';
import { toInputDate } from '../../lib/format.js';
import DocumentosSection from '../../components/DocumentosSection.jsx';

const VAZIO = {
  dataCompra: '', dataPagamento: '', descricao: '', fornecedor: '', notaFiscal: '',
  valorTotal: '', formaPagamento: 'DINHEIRO', situacao: 'PENDENTE', categoria: 'OLEO_DIESEL',
  tipoCulturaServico: 'DESPESA_GERAL', observacoes: '', safraId: '',
  vencimento: '', quantidadeParcelas: '', valorParcela: '', parcelasPagas: '0',
};

const FORMAS_COM_PARCELAS = ['A_PRAZO', 'PARCELADO'];

export default function DespesaForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('despesas', id);
  const { data: safras } = useList('safras');
  const { data: enums } = useEnums();
  const create = useCreate('despesas');
  const update = useUpdate('despesas');
  const remove = useRemove('despesas');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (existente) {
      setForm({
        ...VAZIO,
        ...existente,
        dataCompra: toInputDate(existente.dataCompra),
        dataPagamento: toInputDate(existente.dataPagamento),
        vencimento: toInputDate(existente.vencimento),
        safraId: existente.safraId || '',
        quantidadeParcelas: existente.quantidadeParcelas ?? '',
        valorParcela: existente.valorParcela ?? '',
        parcelasPagas: existente.parcelasPagas ?? 0,
      });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  const mostraParcelas = FORMAS_COM_PARCELAS.includes(form.formaPagamento);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        ...form,
        safraId: form.safraId || null,
        dataPagamento: form.dataPagamento || null,
        vencimento: mostraParcelas ? (form.vencimento || null) : null,
        quantidadeParcelas: mostraParcelas && form.quantidadeParcelas ? Number(form.quantidadeParcelas) : null,
        valorParcela: mostraParcelas && form.valorParcela ? form.valorParcela : null,
        parcelasPagas: mostraParcelas ? Number(form.parcelasPagas || 0) : 0,
      };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else {
        const created = await create.mutateAsync(payload);
        navigate(`/despesas/${created.id}`);
        return;
      }
      navigate('/despesas');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover esta despesa para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/despesas');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Descrição *</label>
        <input required value={form.descricao} onChange={(e) => set('descricao', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Data da compra *</label>
          <input required type="date" value={form.dataCompra} onChange={(e) => set('dataCompra', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Data do pagamento</label>
          <input type="date" value={form.dataPagamento || ''} onChange={(e) => set('dataPagamento', e.target.value)} />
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
          <label>Valor total *</label>
          <input required type="number" step="0.01" value={form.valorTotal} onChange={(e) => set('valorTotal', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Forma de pagamento *</label>
          <select required value={form.formaPagamento} onChange={(e) => set('formaPagamento', e.target.value)}>
            {enums?.FORMA_PAGAMENTO_DESPESA.map((f) => <option key={f} value={f}>{label(f)}</option>)}
          </select>
        </div>
      </div>

      {mostraParcelas && (
        <div className="card">
          <div className="section-title" style={{ marginTop: 0 }}>Parcelamento</div>
          <div className="form-row">
            <div className="form-group">
              <label>Vencimento</label>
              <input type="date" value={form.vencimento || ''} onChange={(e) => set('vencimento', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Qtd. parcelas</label>
              <input type="number" value={form.quantidadeParcelas} onChange={(e) => set('quantidadeParcelas', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Valor por parcela</label>
              <input type="number" step="0.01" value={form.valorParcela} onChange={(e) => set('valorParcela', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Parcelas pagas</label>
              <input type="number" value={form.parcelasPagas} onChange={(e) => set('parcelasPagas', e.target.value)} />
            </div>
          </div>
          {form.quantidadeParcelas && (
            <p className="secundario">Parcelas pendentes: {Math.max(Number(form.quantidadeParcelas) - Number(form.parcelasPagas || 0), 0)}</p>
          )}
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label>Situação *</label>
          <select required value={form.situacao} onChange={(e) => set('situacao', e.target.value)}>
            {enums?.SITUACAO_DESPESA.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Categoria *</label>
          <select required value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
            {enums?.CATEGORIA_DESPESA.map((c) => <option key={c} value={c}>{label(c)}</option>)}
          </select>
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Tipo de cultura/serviço</label>
          <select value={form.tipoCulturaServico} onChange={(e) => set('tipoCulturaServico', e.target.value)}>
            {enums?.TIPO_CULTURA_SERVICO_DESPESA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Safra</label>
          <select value={form.safraId} onChange={(e) => set('safraId', e.target.value)}>
            <option value="">—</option>
            {safras?.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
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

      {isEdit && <DocumentosSection entidadeTipo="DESPESA" entidadeId={id} />}
    </form>
  );
}
