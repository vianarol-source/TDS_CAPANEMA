import { useCallback, useEffect, useState } from 'react';
import * as api from './api.js';

export default function useDados(ativo) {
  const [vendas, setVendas] = useState([]);
  const [despesas, setDespesas] = useState([]);
  const [tiposEmbalagem, setTiposEmbalagem] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [v, d, t] = await Promise.all([
        api.listarVendas(),
        api.listarDespesas(),
        api.listarTiposEmbalagem(),
      ]);
      setVendas(v ?? []);
      setDespesas(d ?? []);
      setTiposEmbalagem(t ?? []);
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

  async function atualizarTipoEmbalagem(id, dados) {
    const atualizado = await api.atualizarTipoEmbalagem(id, dados);
    setTiposEmbalagem((t) => t.map((x) => (x.id === id ? atualizado : x)));
    return atualizado;
  }

  return {
    vendas,
    despesas,
    tiposEmbalagem,
    carregando,
    erro,
    recarregar,
    adicionarVenda,
    atualizarVenda,
    removerVenda,
    adicionarDespesa,
    removerDespesa,
    atualizarTipoEmbalagem,
  };
}
