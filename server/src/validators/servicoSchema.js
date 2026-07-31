import { z } from 'zod';
import {
  TIPO_COLHEITA, FORMA_PAGAMENTO_CLIENTE, SITUACAO_RECEBIMENTO_SERVICO, NFSE_STATUS,
} from '../lib/enums.js';
import { decimalField, optionalDecimalField, dateField, optionalDateField } from './common.js';

export const servicoSchema = z.object({
  clienteId: z.coerce.number().int(),
  safraId: z.coerce.number().int().optional().nullable(),
  propriedadeLocal: z.string().optional().nullable(),
  cidadeComunidade: z.string().optional().nullable(),
  tipoColheita: z.enum(TIPO_COLHEITA),
  dataInicio: dateField(),
  dataTermino: optionalDateField(),
  alqueiresColhidos: decimalField(),
  valorPorAlqueire: decimalField(),
  valorTotal: optionalDecimalField(),
  formaPagamentoCombinada: z.enum(FORMA_PAGAMENTO_CLIENTE).optional().nullable(),
  dataPrevistaRecebimento: optionalDateField(),
  situacaoRecebimento: z.enum(SITUACAO_RECEBIMENTO_SERVICO).optional(),
  observacoes: z.string().optional().nullable(),
  nfseStatus: z.enum(NFSE_STATUS).optional(),
  nfseReferencia: z.string().optional().nullable(),
});
