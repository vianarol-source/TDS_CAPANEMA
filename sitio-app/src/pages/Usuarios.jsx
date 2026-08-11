import { useEffect, useState } from 'react';
import { listarUsuarios, alterarSenha, historicoSenha } from '../api.js';
import { formatarData } from '../data.js';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [expandido, setExpandido] = useState(null);
  const [historico, setHistorico] = useState({});
  const [form, setForm] = useState({ usuarioId: null, senha: '', confirmar: '' });
  const [salvando, setSalvando] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    listarUsuarios().then(setUsuarios);
  }, []);

  async function abrirForm(u) {
    if (expandido === u.id) { setExpandido(null); return; }
    setExpandido(u.id);
    setForm({ usuarioId: u.id, senha: '', confirmar: '' });
    setMsg(null);
    if (!historico[u.id]) {
      const h = await historicoSenha(u.id);
      setHistorico((prev) => ({ ...prev, [u.id]: h }));
    }
  }

  async function salvar(e) {
    e.preventDefault();
    if (form.senha !== form.confirmar) {
      setMsg({ tipo: 'erro', texto: 'As senhas não conferem.' });
      return;
    }
    setSalvando(true);
    setMsg(null);
    try {
      await alterarSenha(form.usuarioId, form.senha);
      setMsg({ tipo: 'ok', texto: 'Senha alterada com sucesso!' });
      setForm((f) => ({ ...f, senha: '', confirmar: '' }));
      const h = await historicoSenha(form.usuarioId);
      setHistorico((prev) => ({ ...prev, [form.usuarioId]: h }));
    } catch (err) {
      setMsg({ tipo: 'erro', texto: err.message });
    } finally {
      setSalvando(false);
    }
  }

  function formatarDataHora(iso) {
    if (!iso) return '';
    const d = new Date(iso.replace(' ', 'T') + 'Z');
    return d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  }

  return (
    <div className="pagina">
      <h2 className="secao-titulo">Usuários</h2>
      <p className="ajuda" style={{ marginBottom: '1rem' }}>
        Qualquer usuária pode alterar a senha de qualquer colega. Toda alteração fica registrada.
      </p>

      <div className="lista-usuarios">
        {usuarios.map((u) => (
          <div key={u.id} className="card usuario-card">
            <div className="usuario-linha" onClick={() => abrirForm(u)}>
              <div>
                <strong>{u.nome}</strong>
                <span className={`badge ${u.senhaDefinida ? 'badge-verde' : 'badge-laranja'}`}>
                  {u.senhaDefinida ? 'Senha definida' : 'Sem senha'}
                </span>
              </div>
              <span className="usuario-seta">{expandido === u.id ? '▲' : '▼'}</span>
            </div>

            {expandido === u.id && (
              <div className="usuario-detalhe">
                <form onSubmit={salvar} className="form-senha">
                  <label>Nova senha para {u.nome}</label>
                  <input
                    type="password"
                    placeholder="Nova senha (mín. 4 caracteres)"
                    value={form.senha}
                    onChange={(e) => setForm((f) => ({ ...f, senha: e.target.value }))}
                    required
                    minLength={4}
                  />
                  <input
                    type="password"
                    placeholder="Confirmar nova senha"
                    value={form.confirmar}
                    onChange={(e) => setForm((f) => ({ ...f, confirmar: e.target.value }))}
                    required
                    minLength={4}
                  />
                  {msg && (
                    <div className={`aviso ${msg.tipo === 'ok' ? 'aviso-ok' : 'aviso-erro'}`}>
                      {msg.texto}
                    </div>
                  )}
                  <button type="submit" className="botao" disabled={salvando}>
                    {salvando ? 'Salvando...' : 'Salvar nova senha'}
                  </button>
                </form>

                <div className="historico-senha">
                  <strong>Histórico de alterações</strong>
                  {(historico[u.id] || []).length === 0 ? (
                    <p className="ajuda">Nenhuma alteração registrada.</p>
                  ) : (
                    <ul className="lista-historico">
                      {(historico[u.id] || []).map((h) => (
                        <li key={h.id}>
                          <span className="hist-data">{formatarDataHora(h.alterado_em)}</span>
                          <span className="hist-quem">por {h.alterado_por_nome}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
