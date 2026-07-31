import { z } from 'zod';
import {
  FORMA_PAGAMENTO_DESPESA, SITUACAO_DESPESA, CATEGORIA_DESPESA, TIPO_CULTURA_SERVICO_DESPESA,
} from '../lib/enums.js';
import { decimalField, optionalDecimalField, dateField, optionalDateField } from './common.js';

export const despesaSchema = z.object({
  dataCompra: dateField(),
  dataPagamento: optionalDateField(),
  descricao: z.string().min(1),
  fornecedor: z.string().optional().nullable(),
  notaFiscal: z.string().optional().nullable(),
  valorTotal: decimalField(),
  formaPagamento: z.enum(FORMA_PAGAMENTO_DESPESA),
  situacao: z.enum(SITUACAO_DESPESA).optional(),
  categoria: z.enum(CATEGORIA_DESPESA),
  tipoCulturaServico: z.enum(TIPO_CULTURA_SERVICO_DESPESA).optional(),
  observacoes: z.string().optional().nullable(),
  safraId: z.coerce.number().int().optional().nullable(),
  vencimento: optionalDateField(),
  quantidadeParcelas: z.coerce.number().int().optional().nullable(),
  valorParcela: optionalDecimalField(),
  parcelasPagas: z.coerce.number().int().optional(),
});
