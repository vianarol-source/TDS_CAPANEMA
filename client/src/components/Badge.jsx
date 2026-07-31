import { label } from '../lib/labels.js';

const TONE_BY_VALUE = {
  PAGA: 'ok', RECEBIDO: 'ok', RECEBIDO_INTEGRAL: 'ok', EMITIDA: 'ok',
  PENDENTE: 'alerta', PARCIAL: 'alerta', PARCIALMENTE_PAGA: 'alerta', NAO_EMITIDA: 'alerta', vence_em_breve: 'alerta',
  VENCIDA: 'erro', VENCIDO: 'erro', vencido: 'erro', ERRO: 'erro',
  CANCELADO: 'info', a_vencer: 'info',
};

export default function Badge({ value }) {
  const tone = TONE_BY_VALUE[value] || '';
  return <span className={`badge ${tone}`}>{label(value)}</span>;
}
