import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove, useList } from '../../hooks/useResource.js';
import { useEnums } from '../../hooks/useMeta.js';
import { label } from '../../lib/labels.js';
import { toInputDate } from '../../lib/format.js';

const VAZIO = {
  data: '', clienteId: '', servicoId: '', safraId: '', alqueiresColhidos: '',
  valorTotalServico: '', valorRecebido: '', formaRecebimento: 'DINHEIRO', contaBancariaDestino: '',
  situacao: 'PENDENTE', observacoes: '',
  culturaGrao: '', quantidadeGrao: '', unidadeMedidaGrao: '', localId: '', dataRecebimentoGrao: '',
};

export default function RecebimentoForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('recebimentos', id);
  const { data: clientes } = useList('clientes');
  const { data: safras } = useList('safras');
  const { data: locais } = useList('locais-armazenagem');
  const { data: enums } = useEnums();
  const create = useCreate('recebimentos');
  const update = useUpdate('recebimentos');
  const remove = useRemove('recebimentos');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  const { data: servicosDoCliente } = useList('servicos', form.clienteId ? { clienteId: form.clienteId } : {});

  useEffect(() => {
    if (existente) {
      setForm({
        ...VAZIO,
        ...existente,
        clienteId: existente.clienteId,
        servicoId: existente.servicoId || '',
        safraId: existente.safraId || '',
        localId: existente.localId || '',
        data: toInputDate(existente.data),
        dataRecebimentoGrao: toInputDate(existente.dataRecebimentoGrao),
        culturaGrao: existente.culturaGrao || '',
        unidadeMedidaGrao: existente.unidadeMedidaGrao || '',
        quantidadeGrao: existente.quantidadeGrao ?? '',
        alqueiresColhidos: existente.alqueiresColhidos ?? '',
      });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleServicoChange(servicoId) {
    const servico = servicosDoCliente?.find((s) => String(s.id) === String(servicoId));
    setForm((f) => ({
      ...f,
      servicoId,
      safraId: servico?.safraId || f.safraId,
      valorTotalServico: servico ? servico.valorTotal : f.valorTotalServico,
      alqueiresColhidos: servico ? servico.alqueiresColhidos : f.alqueiresColhidos,
    }));
  }

  const ehGrao = form.formaRecebimento === 'GRAO' || form.formaRecebimento === 'MISTO';
  const ehDinheiro = form.formaRecebimento === 'DINHEIRO' || form.formaRecebimento === 'MISTO';

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = {
        ...form,
        servicoId: form.servicoId || null,
        safraId: form.safraId || null,
        alqueiresColhidos: form.alqueiresColhidos || null,
        contaBancariaDestino: ehDinheiro ? form.contaBancariaDestino || null : null,
        culturaGrao: ehGrao ? form.culturaGrao || null : null,
        quantidadeGrao: ehGrao ? form.quantidadeGrao || null : null,
        unidadeMedidaGrao: ehGrao ? form.unidadeMedidaGrao || null : null,
        localId: ehGrao ? form.localId || null : null,
        dataRecebimentoGrao: ehGrao ? form.dataRecebimentoGrao || null : null,
      };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else await create.mutateAsync(payload);
      navigate('/recebimentos');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover este recebimento para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/recebimentos');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label>Data *</label>
          <input required type="date" value={form.data} onChange={(e) => set('data', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Cliente *</label>
          <select required value={form.clienteId} onChange={(e) => { set('clienteId', e.target.value); set('servicoId', ''); }}>
            <option value="">Selecione...</option>
            {clientes?.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Serviço vinculado</label>
        <select value={form.servicoId} onChange={(e) => handleServicoChange(e.target.value)}>
          <option value="">—</option>
          {servicosDoCliente?.map((s) => <option key={s.id} value={s.id}>{label(s.tipoColheita)} · {formatServico(s)}</option>)}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Alqueires colhidos</label>
          <input type="number" step="0.01" value={form.alqueiresColhidos || ''} onChange={(e) => set('alqueiresColhidos', e.target.value)} />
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
          <label>Valor total do serviço *</label>
          <input required type="number" step="0.01" value={form.valorTotalServico} onChange={(e) => set('valorTotalServico', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Valor recebido *</label>
          <input required type="number" step="0.01" value={form.valorRecebido} onChange={(e) => set('valorRecebido', e.target.value)} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Forma de recebimento *</label>
          <select required value={form.formaRecebimento} onChange={(e) => set('formaRecebimento', e.target.value)}>
            {enums?.FORMA_RECEBIMENTO.map((f) => <option key={f} value={f}>{label(f)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Situação *</label>
          <select required value={form.situacao} onChange={(e) => set('situacao', e.target.value)}>
            {enums?.SITUACAO_RECEBIMENTO_FINANCEIRO.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
      </div>

      {ehDinheiro && (
        <div className="form-group">
          <label>Conta bancária de destino</label>
          <input value={form.contaBancariaDestino || ''} onChange={(e) => set('contaBancariaDestino', e.target.value)} />
        </div>
      )}

      {ehGrao && (
        <div className="card">
          <div className="section-title" style={{ marginTop: 0 }}>Recebimento em grão</div>
          <div className="form-row">
            <div className="form-group">
              <label>Cultura do grão *</label>
              <select required={ehGrao} value={form.culturaGrao} onChange={(e) => set('culturaGrao', e.target.value)}>
                <option value="">Selecione...</option>
                {enums?.TIPO_COLHEITA.map((t) => <option key={t} value={t}>{label(t)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Quantidade *</label>
              <input required={ehGrao} type="number" step="0.001" value={form.quantidadeGrao} onChange={(e) => set('quantidadeGrao', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Unidade *</label>
              <select required={ehGrao} value={form.unidadeMedidaGrao} onChange={(e) => set('unidadeMedidaGrao', e.target.value)}>
                <option value="">Selecione...</option>
                {enums?.UNIDADE_MEDIDA_GRAO.map((u) => <option key={u} value={u}>{label(u)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Local de armazenagem *</label>
              <select required={ehGrao} value={form.localId} onChange={(e) => set('localId', e.target.value)}>
                <option value="">Selecione...</option>
                {locais?.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Data do recebimento do grão</label>
            <input type="date" value={form.dataRecebimentoGrao || ''} onChange={(e) => set('dataRecebimentoGrao', e.target.value)} />
          </div>
        </div>
      )}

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

function formatServico(s) {
  return `${new Date(s.dataInicio).toLocaleDateString('pt-BR', { timeZone: 'UTC' })} · ${s.alqueiresColhidos} alq.`;
}
