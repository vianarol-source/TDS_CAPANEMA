import { useEffect, useState } from 'react';
import * as api from '../api.js';

export default function Login({ onEntrar }) {
  const [usuarios, setUsuarios] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api
      .listarUsuarios()
      .then(setUsuarios)
      .catch(() => setErro('Não foi possível conectar ao servidor. Tente novamente em alguns instantes.'));
  }, []);

  function escolherUsuario(u) {
    setUsuario(u);
    setSenha('');
    setConfirmarSenha('');
    setErro('');
  }

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    if (!usuario.senhaDefinida && senha !== confirmarSenha) {
      setErro('As senhas digitadas são diferentes.');
      return;
    }
    setEnviando(true);
    try {
      const dados = usuario.senhaDefinida
        ? await api.login(usuario.id, senha)
        : await api.criarSenha(usuario.id, senha);
      onEntrar(dados);
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login-tela">
      <div className="login-card">
        <h1>🌱 Sítio Possatto</h1>
        <p className="ajuda">Direto do campo - controle financeiro</p>

        {!usuario && (
          <>
            <p className="ajuda">Quem está usando o app agora?</p>
            {erro && <p className="erro">{erro}</p>}
            {!usuarios && !erro && <p className="ajuda">Carregando...</p>}
            <div className="lista-usuarios">
              {usuarios?.map((u) => (
                <button key={u.id} className="botao-usuario" onClick={() => escolherUsuario(u)}>
                  {u.nome}
                </button>
              ))}
            </div>
          </>
        )}

        {usuario && (
          <form className="form" onSubmit={enviar}>
            <p className="ajuda">
              {usuario.senhaDefinida
                ? `Digite a senha de ${usuario.nome}.`
                : `Primeiro acesso de ${usuario.nome}! Crie uma senha para usar sempre.`}
            </p>
            <div className="campo">
              <label htmlFor="senha">Senha</label>
              <input id="senha" type="password" autoFocus value={senha} onChange={(e) => setSenha(e.target.value)} />
            </div>
            {!usuario.senhaDefinida && (
              <div className="campo">
                <label htmlFor="confirmar-senha">Confirme a senha</label>
                <input id="confirmar-senha" type="password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} />
              </div>
            )}
            {erro && <p className="erro">{erro}</p>}
            <button className="botao" type="submit" disabled={enviando}>
              {enviando ? 'Aguarde...' : usuario.senhaDefinida ? 'Entrar' : 'Criar senha e entrar'}
            </button>
            <button type="button" className="botao botao-secundario" onClick={() => setUsuario(null)}>Voltar</button>
          </form>
        )}
      </div>
    </div>
  );
}
