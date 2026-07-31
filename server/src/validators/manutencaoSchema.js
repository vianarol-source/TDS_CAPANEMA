import { z } from 'zod';
import { FORMA_PAGAMENTO_DESPESA, SITUACAO_DESPESA } from '../lib/enums.js';
import { decimalField, dateField } from './common.js';

export const manutencaoSchema = z.object({
  data: dateField(),
  tipoManutencao: z.string().min(1),
  pecaServico: z.string().min(1),
  fornecedor: z.string().optional().nullable(),
  notaFiscal: z.string().optional().nullable(),
  valor: decimalField(),
  observacoes: z.string().optional().nullable(),
  formaPagamento: z.enum(FORMA_PAGAMENTO_DESPESA),
  situacao: z.enum(SITUACAO_DESPESA).optional(),
  safraId: z.coerce.number().int().optional().nullable(),
});
