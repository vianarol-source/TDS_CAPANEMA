import { useState } from 'react';
import { api } from '../api/client.js';

export default function Perfil() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');
    try {
      await api.post('/auth/change-password', { senhaAtual, novaSenha });
      setMensagem('Senha alterada com sucesso.');
      setSenhaAtual('');
      setNovaSenha('');
    } catch (err) {
      setErro(err.response?.data?.error || 'Não foi possível alterar a senha.');
    }
  }

  return (
    <div>
      <div className="section-title" style={{ marginTop: 0 }}>Trocar senha</div>
      <form onSubmit={handleSubmit} className="card">
        <div className="form-group">
          <label>Senha atual</label>
          <input required type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Nova senha</label>
          <input required minLength={6} type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
        </div>
        {erro && <p className="error-text">{erro}</p>}
        {mensagem && <p className="secundario" style={{ color: 'var(--verde)' }}>{mensagem}</p>}
        <button className="btn btn-primary" type="submit">Alterar senha</button>
      </form>
    </div>
  );
}
