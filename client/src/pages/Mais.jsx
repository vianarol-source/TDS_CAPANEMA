import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ITENS = [
  { to: '/clientes', label: 'Clientes', icon: '👤' },
  { to: '/safras', label: 'Safras', icon: '📅' },
  { to: '/manutencoes', label: 'Manutenção da colhedeira', icon: '🔧' },
  { to: '/relatorios', label: 'Relatórios', icon: '📊' },
  { to: '/contas-a-pagar', label: 'Contas a pagar', icon: '📤' },
  { to: '/contas-a-receber', label: 'Contas a receber', icon: '📥' },
  { to: '/lixeira', label: 'Lixeira / Histórico', icon: '🗑️' },
  { to: '/perfil', label: 'Meu perfil', icon: '⚙️' },
];

export default function Mais() {
  const { user } = useAuth();
  return (
    <div>
      <div className="card">
        <div className="principal">{user?.nome}</div>
        <div className="secundario">{user?.email}</div>
      </div>
      <div className="card">
        {ITENS.map((item) => (
          <Link key={item.to} to={item.to} className="list-item">
            <div className="principal">{item.icon} {item.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
