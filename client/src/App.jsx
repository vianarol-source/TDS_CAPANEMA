import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Mais from './pages/Mais.jsx';
import Perfil from './pages/Perfil.jsx';
import Busca from './pages/Busca.jsx';
import Lixeira from './pages/Lixeira.jsx';

import ClientesList from './pages/clientes/List.jsx';
import ClienteForm from './pages/clientes/Form.jsx';

import ServicosList from './pages/servicos/List.jsx';
import ServicoForm from './pages/servicos/Form.jsx';

import DespesasList from './pages/despesas/List.jsx';
import DespesaForm from './pages/despesas/Form.jsx';

import RecebimentosList from './pages/recebimentos/List.jsx';
import RecebimentoForm from './pages/recebimentos/Form.jsx';

import ContasAPagar from './pages/contas/APagar.jsx';
import ContasAReceber from './pages/contas/AReceber.jsx';

import EstoquePainel from './pages/estoque/Painel.jsx';
import VendaForm from './pages/estoque/VendaForm.jsx';
import LocalForm from './pages/estoque/LocalForm.jsx';

import SafrasList from './pages/safras/List.jsx';
import SafraForm from './pages/safras/Form.jsx';

import ManutencoesList from './pages/manutencoes/List.jsx';
import ManutencaoForm from './pages/manutencoes/Form.jsx';

import Relatorios from './pages/relatorios/Relatorios.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={(
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        )}
      >
        <Route path="/" element={<Dashboard />} />

        <Route path="/clientes" element={<ClientesList />} />
        <Route path="/clientes/novo" element={<ClienteForm />} />
        <Route path="/clientes/:id" element={<ClienteForm />} />

        <Route path="/servicos" element={<ServicosList />} />
        <Route path="/servicos/novo" element={<ServicoForm />} />
        <Route path="/servicos/:id" element={<ServicoForm />} />

        <Route path="/despesas" element={<DespesasList />} />
        <Route path="/despesas/novo" element={<DespesaForm />} />
        <Route path="/despesas/:id" element={<DespesaForm />} />

        <Route path="/recebimentos" element={<RecebimentosList />} />
        <Route path="/recebimentos/novo" element={<RecebimentoForm />} />
        <Route path="/recebimentos/:id" element={<RecebimentoForm />} />

        <Route path="/contas-a-pagar" element={<ContasAPagar />} />
        <Route path="/contas-a-receber" element={<ContasAReceber />} />

        <Route path="/estoque" element={<EstoquePainel />} />
        <Route path="/estoque/vendas/novo" element={<VendaForm />} />
        <Route path="/estoque/vendas/:id" element={<VendaForm />} />
        <Route path="/estoque/locais/novo" element={<LocalForm />} />
        <Route path="/estoque/locais/:id" element={<LocalForm />} />

        <Route path="/safras" element={<SafrasList />} />
        <Route path="/safras/novo" element={<SafraForm />} />
        <Route path="/safras/:id" element={<SafraForm />} />

        <Route path="/manutencoes" element={<ManutencoesList />} />
        <Route path="/manutencoes/novo" element={<ManutencaoForm />} />
        <Route path="/manutencoes/:id" element={<ManutencaoForm />} />

        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/busca" element={<Busca />} />
        <Route path="/lixeira" element={<Lixeira />} />
        <Route path="/mais" element={<Mais />} />
        <Route path="/perfil" element={<Perfil />} />
      </Route>
    </Routes>
  );
}
