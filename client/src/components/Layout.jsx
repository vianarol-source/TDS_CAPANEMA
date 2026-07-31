import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: '🏠', end: true },
  { to: '/servicos', label: 'Serviços', icon: '🌾' },
  { to: '/despesas', label: 'Financeiro', icon: '💵' },
  { to: '/estoque', label: 'Estoque', icon: '📦' },
  { to: '/mais', label: 'Mais', icon: '☰' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="top-bar">
        <h1>L.A Colheitas · S440</h1>
        <div className="top-bar-actions">
          <button className="icon-btn" onClick={() => navigate('/busca')} aria-label="Buscar">🔍</button>
          <button
            className="icon-btn"
            onClick={() => { logout(); navigate('/login'); }}
            aria-label="Sair"
            title={user?.nome}
          >
            Sair
          </button>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
