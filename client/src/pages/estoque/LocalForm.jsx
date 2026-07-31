import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useItem, useCreate, useUpdate, useRemove } from '../../hooks/useResource.js';

const VAZIO = { nome: '', enderecoOpcional: '' };

export default function LocalForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { data: existente } = useItem('locais-armazenagem', id);
  const create = useCreate('locais-armazenagem');
  const update = useUpdate('locais-armazenagem');
  const remove = useRemove('locais-armazenagem');
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');

  useEffect(() => { if (existente) setForm({ ...VAZIO, ...existente }); }, [existente]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    try {
      if (isEdit) await update.mutateAsync({ id, ...form });
      else await create.mutateAsync(form);
      navigate('/estoque');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível salvar.');
    }
  }

  async function handleDelete() {
    if (!confirm('Mover este local para a lixeira?')) return;
    await remove.mutateAsync(id);
    navigate('/estoque');
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nome *</label>
        <input required value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} />
      </div>
      <div className="form-group">
        <label>Endereço (opcional)</label>
        <input value={form.enderecoOpcional || ''} onChange={(e) => setForm((f) => ({ ...f, enderecoOpcional: e.target.value }))} />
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
