import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove, useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import { label } from '../../lib/labels.js';
import { toInputDate } from '../../lib/format.js';

const VAZIO = {
  clienteId: '', safraId: '', propriedadeLocal: '', cidadeComunidade: '', tipoColheita: 'SOJA',
  dataInicio: '', dataTermino: '', alqueiresColhidos: '', valorPorAlqueire: '', valorTotal: '',
  formaPagamentoCombinada: '', dataPrevistaRecebimento: '', situacaoRecebimento: 'PENDENTE',
  observacoes: '', nfseStatus: 'NAO_EMITIDA', nfseReferencia: '',
};

export default function ServicoForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('servicos', id);
  const { data: clientes } = useList('clientes');
  const { data: safras } = useList('safras');
  const { data: enums } = useEnums();
  const create = useCreate('servicos');
  const update = useUpdate('servicos');
  const remove = useRemove('servicos');
  const [form, setForm] = useState(VAZIO);
  const [totalManual, setTotalManual] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (existente) {
      setForm({
        ...VAZIO,
        ...existente,
        clienteId: existente.clienteId,
        safraId: existente.safraId || '',
        dataInicio: toInputDate(existente.dataInicio),
        dataTermino: toInputDate(existente.dataTermino),
        dataPrevistaRecebimento: toInputDate(existente.dataPrevistaRecebimento),
        formaPagamentoCombinada: existente.formaPagamentoCombinada || '',
      });
    }
  }, [existente]);

  const valorCalculado = (Number(form.alqueiresColhidos) || 0) * (Number(form.valorPorAlqueire) || 0);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        ...form,
        safraId: form.safraId || null,
        valorTotal: totalManual ? form.valorTotal : String(valorCalculado),
        dataTermino: form.dataTermino || null,
        dataPrevistaRecebimento: form.dataPrevistaRecebimento || null,
        formaPagamentoCombinada: form.formaPagamentoCombinada || null,
        nfseReferencia: form.nfseReferencia || null,
      };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else await create.mutateAsync(payload);
      navigate('/servicos');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover este serviço para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/servicos');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Cliente *</label>
        <select required value={form.clienteId} onChange={(e) => set('clienteId', e.target.value)}>
          <option value="">Selecione...</option>
          {clientes?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Tipo de colheita *</label>
          <select required value={form.tipoColheita} onChange={(e) => set('tipoColheita', e.target.value)}>
            {enums?.TIPO_COLHEITA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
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
      <div className="form-row">
        <div className="form-group">
          <label>Propriedade/Local</label>
          <input value={form.propriedadeLocal || ''} onChange={(e) => set('propriedadeLocal', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Cidade/Comunidade</label>
          <input value={form.cidadeComunidade || ''} onChange={(e) => set('cidadeComunidade', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Data início *</label>
          <input required type="date" value={form.dataInicio} onChange={(e) => set('dataInicio', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Data término</label>
          <input type="date" value={form.dataTermino || ''} onChange={(e) => set('dataTermino', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Alqueires colhidos *</label>
          <input required type="number" step="0.01" value={form.alqueiresColhidos} onChange={(e) => set('alqueiresColhidos', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Valor por alqueire *</label>
          <input required type="number" step="0.01" value={form.valorPorAlqueire} onChange={(e) => set('valorPorAlqueire', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>
          <input type="checkbox" style={{ width: 'auto', marginRight: 6 }} checked={totalManual} onChange={(e) => setTotalManual(e.target.checked)} />
          Editar valor total manualmente (desconto/acréscimo)
        </label>
        {totalManual ? (
          <input type="number" step="0.01" value={form.valorTotal} onChange={(e) => set('valorTotal', e.target.value)} />
        ) : (
          <input disabled value={valorCalculado.toFixed(2)} />
        )}
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Forma de pagamento combinada</label>
          <select value={form.formaPagamentoCombinada} onChange={(e) => set('formaPagamentoCombinada', e.target.value)}>
            <option value="">—</option>
            <option value="DINHEIRO">Dinheiro</option>
            <option value="GRAO">Grão</option>
            <option value="DINHEIRO_E_GRAO">Dinheiro e grão</option>
          </select>
        </div>
        <div className="form-group">
          <label>Data prevista de recebimento</label>
          <input type="date" value={form.dataPrevistaRecebimento || ''} onChange={(e) => set('dataPrevistaRecebimento', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Situação do recebimento</label>
        <select value={form.situacaoRecebimento} onChange={(e) => set('situacaoRecebimento', e.target.value)}>
          {enums?.SITUACAO_RECEBIMENTO_SERVICO.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Observações</label>
        <textarea value={form.observacoes || ''} onChange={(e) => set('observacoes', e.target.value)} />
      </div>

      <div className="section-title">NFS-e (preparação — emissão não implementada)</div>
      <div className="form-row">
        <div className="form-group">
          <label>Status NFS-e</label>
          <select value={form.nfseStatus} onChange={(e) => set('nfseStatus', e.target.value)}>
            {enums?.NFSE_STATUS.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Referência NFS-e</label>
          <input value={form.nfseReferencia || ''} onChange={(e) => set('nfseReferencia', e.target.value)} />
        </div>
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
