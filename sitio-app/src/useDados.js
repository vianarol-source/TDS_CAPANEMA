import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';

export default function useDados(ativo) {
  const [vendas, setVendas] = useState([]);
  const [despesas, setDespesas] = useState([]);
  const [tiposEmbalagem, setTiposEmbalagem] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [v, d, t, c] = await Promise.all([
        api.listarVendas(),
        api.listarDespesas(),
        api.listarTiposEmbalagem(),
        api.listarClientes(),
      ]);
      setVendas(v ?? []);
      setDespesas(d ?? []);
      setTiposEmbalagem(t ?? []);
      setClientes(c ?? []);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carregamento inicial dos dados
    if (ativo) recarregar();
  }, [ativo, recarregar]);

  async function adicionarVenda(dados) {
    const nova = await api.criarVenda(dados);
    setVendas((v) => [nova, ...v]);
    return nova;
  }

  async function atualizarVenda(id, alteracoes) {
    const atualizada = await api.atualizarVenda(id, alteracoes);
    setVendas((v) => v.map((x) => (x.id === id ? atualizada : x)));
    return atualizada;
  }

  async function removerVenda(id) {
    await api.removerVenda(id);
    setVendas((v) => v.filter((x) => x.id !== id));
  }

  async function adicionarDespesa(dados) {
    const nova = await api.criarDespesa(dados);
    setDespesas((d) => [nova, ...d]);
    return nova;
  }

  async function removerDespesa(id) {
    await api.removerDespesa(id);
    setDespesas((d) => d.filter((x) => x.id !== id));
  }

  async function adicionarCliente(dados) {
    const novo = await api.criarCliente(dados);
    setClientes((c) => [...c, novo].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')));
    return novo;
  }

  async function atualizarCliente(id, dados) {
    const atualizado = await api.atualizarCliente(id, dados);
    setClientes((c) => c.map((x) => (x.id === id ? { ...x, ...atualizado } : x)));
    return atualizado;
  }

  async function removerCliente(id) {
    await api.removerCliente(id);
    setClientes((c) => c.filter((x) => x.id !== id));
  }

  async function atualizarTipoEmbalagem(id, dados) {
    const atualizado = await api.atualizarTipoEmbalagem(id, dados);
    setTiposEmbalagem((t) => t.map((x) => (x.id === id ? atualizado : x)));
    return atualizado;
  }

  return {
    vendas,
    despesas,
    tiposEmbalagem,
    clientes,
    carregando,
    erro,
    recarregar,
    adicionarVenda,
    atualizarVenda,
    removerVenda,
    adicionarDespesa,
    removerDespesa,
    atualizarTipoEmbalagem,
    adicionarCliente,
    atualizarCliente,
    removerCliente,
  };
}
