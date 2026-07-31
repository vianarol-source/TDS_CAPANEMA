import { useNavigate, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/despesas', label: 'Despesas' },
  { to: '/recebimentos', label: 'Recebimentos' },
  { to: '/contas-a-pagar', label: 'A pagar' },
  { to: '/contas-a-receber', label: 'A receber' },
];

export default function FinanceiroTabs() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="tabs">
      {TABS.map((tab) => (
        <button
          key={tab.to}
          type="button"
          className={pathname.startsWith(tab.to) ? 'active' : ''}
          onClick={() => navigate(tab.to)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
