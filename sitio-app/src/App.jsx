import { useState } from 'react';
import Login from './pages/Login.jsx';
import Resumo from './pages/Resumo.jsx';
import Vendas from './pages/Vendas.jsx';
import Despesas from './pages/Despesas.jsx';
import Relatorios from './pages/Relatorios.jsx';
import Clientes from './pages/Clientes.jsx';
import Usuarios from './pages/Usuarios.jsx';
import useDados from './useDados.js';
import * as api from './api.js';

const ABAS = [
  { id: 'resumo', titulo: 'Resumo', icone: '🏠' },
  { id: 'vendas', titulo: 'Vendas', icone: '🧺' },
  { id: 'clientes', titulo: 'Clientes', icone: '🧑‍🤝‍🧑' },
  { id: 'despesas', titulo: 'Despesas', icone: '💸' },
  { id: 'relatorios', titulo: 'Relatórios', icone: '📊' },
  { id: 'usuarios', titulo: 'Usuários', icone: '👥' },
];

export default function App() {
  const [usuario, setUsuario] = useState(api.getUsuario);
  const [aba, setAba] = useState('resumo');
  const dados = useDados(!!usuario);

  function sair() {
    api.sair();
    setUsuario(null);
  }

  if (!usuario) return <Login onEntrar={(d) => setUsuario(d.usuario)} />;

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-topo">
          <span>🌱 Sítio Possatto</span>
          <div className="app-header-usuario">
            <span>Olá, {usuario.nome}</span>
            <button className="botao-sair" onClick={sair}>Sair</button>
          </div>
        </div>
        <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>Direto do campo - controle financeiro</div>
      </header>

      <main className="app-main">
        {dados.erro && (
          <div className="aviso-erro">
            ⚠️ {dados.erro}
            <button onClick={dados.recarregar} style={{ marginLeft: 8 }}>Tentar novamente</button>
          </div>
        )}
        {dados.carregando && <div className="ajuda" style={{ padding: '1rem', textAlign: 'center' }}>Carregando dados...</div>}
        {!dados.carregando && (
          <>
            {aba === 'resumo' && <Resumo dados={dados} />}
            {aba === 'vendas' && <Vendas dados={dados} />}
            {aba === 'despesas' && <Despesas dados={dados} />}
            {aba === 'relatorios' && <Relatorios dados={dados} />}
            {aba === 'clientes' && <Clientes dados={dados} />}
            {aba === 'usuarios' && <Usuarios />}
          </>
        )}
      </main>

      <nav className="app-nav">
        {ABAS.map((item) => (
          <button
            key={item.id}
            className={`app-nav-item ${aba === item.id ? 'ativo' : ''}`}
            onClick={() => setAba(item.id)}
          >
            <span className="app-nav-icone">{item.icone}</span>
            <span>{item.titulo}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
