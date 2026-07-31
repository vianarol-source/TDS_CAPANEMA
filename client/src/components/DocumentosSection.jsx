import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { useEnums } from '../hooks/useMeta.js';
import { label } from '../lib/labels.js';

export default function DocumentosSection({ entidadeTipo, entidadeId }) {
  const queryClient = useQueryClient();
  const { data: enums } = useEnums();
  const [tipoDocumento, setTipoDocumento] = useState('NOTA_FISCAL');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  const { data: documentos } = useQuery({
    queryKey: ['documentos', entidadeTipo, entidadeId],
    queryFn: async () => (await api.get('/documentos', { params: { entidadeTipo, entidadeId } })).data,
    enabled: !!entidadeId,
  });

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErro('');
    setEnviando(true);
    try {
      const formData = new FormData();
      formData.append('arquivo', file);
      formData.append('entidadeTipo', entidadeTipo);
      formData.append('entidadeId', entidadeId);
      formData.append('tipoDocumento', tipoDocumento);
      await api.post('/documentos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      queryClient.invalidateQueries({ queryKey: ['documentos', entidadeTipo, entidadeId] });
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível enviar o arquivo.');
    } finally {
      setEnviando(false);
      e.target.value = '';
    }
  }

  async function handleRemove(id) {
    if (!confirm('Remover este anexo?')) return;
    await api.delete(`/documentos/${id}`);
    queryClient.invalidateQueries({ queryKey: ['documentos', entidadeTipo, entidadeId] });
  }

  async function handleView(doc) {
    const response = await api.get(`/documentos/${doc.id}/arquivo`, { responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  if (!entidadeId) return null;

  return (
    <div className="form-group">
      <div className="section-title" style={{ marginTop: 8 }}>Anexos</div>
      {documentos?.map((doc) => (
        <div className="list-item" key={doc.id}>
          <button type="button" className="btn-sm" style={{ background: 'none', border: 'none', textAlign: 'left', color: 'var(--azul)', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => handleView(doc)}>
            {label(doc.tipoDocumento)} · {doc.nomeArquivo}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemove(doc.id)}>Excluir</button>
        </div>
      ))}
      <div className="form-row" style={{ marginTop: 8 }}>
        <select value={tipoDocumento} onChange={(e) => setTipoDocumento(e.target.value)}>
          {enums?.TIPO_DOCUMENTO.map((t) => <option key={t} value={t}>{label(t)}</option>)}
        </select>
        <input type="file" accept="image/*,application/pdf" onChange={handleUpload} disabled={enviando} />
      </div>
      {erro && <p className="error-text">{erro}</p>}
    </div>
  );
}
