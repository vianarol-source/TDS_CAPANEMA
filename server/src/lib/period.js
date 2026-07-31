export function resolvePeriod(query) {
  const { periodo, dataInicio, dataFim } = query;
  const now = new Date();

  if (periodo === 'mes_anterior') {
    const inicio = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const fim = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    return { dataInicio: inicio, dataFim: fim };
  }
  if (periodo === 'ano_atual') {
    return { dataInicio: new Date(now.getFullYear(), 0, 1), dataFim: new Date(now.getFullYear(), 11, 31, 23, 59, 59) };
  }
  if (periodo === 'custom' && dataInicio && dataFim) {
    return { dataInicio: new Date(dataInicio), dataFim: new Date(`${dataFim}T23:59:59`) };
  }
  const inicio = new Date(now.getFullYear(), now.getMonth(), 1);
  const fim = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  return { dataInicio: inicio, dataFim: fim };
}

/**
 * Flexible resolver for report filters. Returns { dataInicio, dataFim } or null
 * (null = no date filter, e.g. quando safra completa ou nenhum filtro foi informado).
 */
export function resolveReportPeriod(query) {
  const { periodo, dataInicio, dataFim, mes, ano } = query;

  if (periodo === 'safra_completa') return null;
  if (dataInicio && dataFim) return { dataInicio: new Date(dataInicio), dataFim: new Date(`${dataFim}T23:59:59`) };
  if (mes && ano) {
    const m = Number(mes) - 1;
    const y = Number(ano);
    return { dataInicio: new Date(y, m, 1), dataFim: new Date(y, m + 1, 0, 23, 59, 59) };
  }
  if (ano) {
    const y = Number(ano);
    return { dataInicio: new Date(y, 0, 1), dataFim: new Date(y, 11, 31, 23, 59, 59) };
  }
  if (periodo) return resolvePeriod(query);
  return null;
}
