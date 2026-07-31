export const LABELS = {
  SOJA: 'Soja', MILHO: 'Milho', TRIGO: 'Trigo', AVEIA: 'Aveia', FEIJAO: 'Feijão', OUTRA: 'Outra',
  DESPESA_GERAL: 'Despesa geral', REVISAO: 'Revisão', MANUTENCAO: 'Manutenção',

  DINHEIRO: 'Dinheiro', GRAO: 'Grão', DINHEIRO_E_GRAO: 'Dinheiro e grão', MISTO: 'Misto (dinheiro + grão)',

  PENDENTE: 'Pendente', PARCIAL: 'Parcial', RECEBIDO: 'Recebido', VENCIDO: 'Vencido', CANCELADO: 'Cancelado',
  RECEBIDO_INTEGRAL: 'Recebido integralmente',
  PAGA: 'Paga', PARCIALMENTE_PAGA: 'Parcialmente paga', VENCIDA: 'Vencida',

  NAO_EMITIDA: 'Não emitida', EMITIDA: 'Emitida', ERRO: 'Erro',

  A_VISTA: 'À vista', A_PRAZO: 'A prazo', PARCELADO: 'Parcelado', PIX: 'Pix', BOLETO: 'Boleto',
  CARTAO: 'Cartão', TRANSFERENCIA: 'Transferência', OUTRA_FORMA: 'Outra',

  OLEO_DIESEL: 'Óleo diesel', PECAS: 'Peças', SERVICOS_TERCEIROS: 'Serviços de terceiros',
  MAO_DE_OBRA: 'Mão de obra', SALARIOS: 'Salários', ALIMENTACAO: 'Alimentação', HOSPEDAGEM: 'Hospedagem',
  TRANSPORTE_PRANCHA: 'Transporte/Prancha', IMPOSTOS: 'Impostos', CONTABILIDADE: 'Contabilidade', OUTRAS: 'Outras',

  SACA: 'Saca', KG: 'Kg', TONELADA: 'Tonelada',

  NOTA_FISCAL: 'Nota fiscal', RECIBO: 'Recibo', COMPROVANTE_PIX: 'Comprovante de pix',
  CONTRATO: 'Contrato', OUTRO: 'Outro',

  a_vencer: 'A vencer', vence_em_breve: 'Vence em breve', vencido: 'Vencido',

  cliente: 'Cliente', safra: 'Safra', local: 'Local de armazenagem', servico: 'Serviço',
  despesa: 'Despesa', recebimento: 'Recebimento', venda_grao: 'Venda de grão', manutencao: 'Manutenção',
};

export function label(value) {
  return LABELS[value] ?? value;
}
