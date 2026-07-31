import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove } from '../../hooks/useResource.js';

const VAZIO = {
  nome: '', cpfCnpj: '', enderecoCompleto: '', cidade: '', estado: '', contato: '',
  inscricaoEstadualCadPro: '', propriedadeLocalidade: '', observacoes: '',
  valorCombinadoPorAlqueire: '', formaPagamentoCombinada: '',
};

export default function ClienteForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('clientes', id);
  const create = useCreate('clientes');
  const update = useUpdate('clientes');
  const remove = useRemove('clientes');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (existente) {
      setForm({ ...VAZIO, ...existente, valorCombinadoPorAlqueire: existente.valorCombinadoPorAlqueire ?? '' });
    }
  }, [existente]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      const payload = { ...form, valorCombinadoPorAlqueire: form.valorCombinadoPorAlqueire || null, formaPagamentoCombinada: form.formaPagamentoCombinada || null };
      if (isEdit) await update.mutateAsync({ id, ...payload });
      else await create.mutateAsync(payload);
      navigate('/clientes');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover este cliente para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/clientes');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nome *</label>
        <input required value={form.nome} onChange={(e) => set('nome', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>CPF/CNPJ</label>
          <input value={form.cpfCnpj || ''} onChange={(e) => set('cpfCnpj', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Contato</label>
          <input value={form.contato || ''} onChange={(e) => set('contato', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Propriedade/Localidade</label>
        <input value={form.propriedadeLocalidade || ''} onChange={(e) => set('propriedadeLocalidade', e.target.value)} />
      </div>
      <div className="form-group">
        <label>Endereço completo</label>
        <input value={form.enderecoCompleto || ''} onChange={(e) => set('enderecoCompleto', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Cidade</label>
          <input value={form.cidade || ''} onChange={(e) => set('cidade', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Estado</label>
          <input value={form.estado || ''} onChange={(e) => set('estado', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label>Inscrição estadual ou CAD/PRO</label>
        <input value={form.inscricaoEstadualCadPro || ''} onChange={(e) => set('inscricaoEstadualCadPro', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Valor combinado por alqueire</label>
          <input type="number" step="0.01" value={form.valorCombinadoPorAlqueire || ''} onChange={(e) => set('valorCombinadoPorAlqueire', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Forma de pagamento combinada</label>
          <select value={form.formaPagamentoCombinada || ''} onChange={(e) => set('formaPagamentoCombinada', e.target.value)}>
            <option value="">—</option>
            <option value="DINHEIRO">Dinheiro</option>
            <option value="GRAO">Grão</option>
            <option value="DINHEIRO_E_GRAO">Dinheiro e grão</option>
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
    </form>
  );
}
