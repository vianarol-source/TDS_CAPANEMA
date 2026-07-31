import { z } from 'zod';
import {
  FORMA_RECEBIMENTO, SITUACAO_RECEBIMENTO_FINANCEIRO, TIPO_COLHEITA, UNIDADE_MEDIDA_GRAO,
} from '../lib/enums.js';
import { decimalField, optionalDecimalField, dateField, optionalDateField } from './common.js';

export const recebimentoSchema = z.object({
  data: dateField(),
  clienteId: z.coerce.number().int(),
  servicoId: z.coerce.number().int().optional().nullable(),
  safraId: z.coerce.number().int().optional().nullable(),
  alqueiresColhidos: optionalDecimalField(),
  valorTotalServico: decimalField(),
  valorRecebido: decimalField(),
  formaRecebimento: z.enum(FORMA_RECEBIMENTO),
  contaBancariaDestino: z.string().optional().nullable(),
  situacao: z.enum(SITUACAO_RECEBIMENTO_FINANCEIRO).optional(),
  observacoes: z.string().optional().nullable(),

  culturaGrao: z.enum(TIPO_COLHEITA).optional().nullable(),
  quantidadeGrao: optionalDecimalField(),
  unidadeMedidaGrao: z.enum(UNIDADE_MEDIDA_GRAO).optional().nullable(),
  localId: z.coerce.number().int().optional().nullable(),
  dataRecebimentoGrao: optionalDateField(),
}).refine(
  (data) => {
    if (data.formaRecebimento === 'GRAO' || data.formaRecebimento === 'MISTO') {
      return data.culturaGrao && data.quantidadeGrao && data.unidadeMedidaGrao && data.localId;
    }
    return true;
  },
  { message: 'Para recebimento em grão é obrigatório informar cultura, quantidade, unidade e local de armazenagem.' },
);

export const recebimentoUpdateSchema = z.object({
  data: dateField().optional(),
  clienteId: z.coerce.number().int().optional(),
  servicoId: z.coerce.number().int().optional().nullable(),
  safraId: z.coerce.number().int().optional().nullable(),
  alqueiresColhidos: optionalDecimalField(),
  valorTotalServico: decimalField().optional(),
  valorRecebido: decimalField().optional(),
  formaRecebimento: z.enum(FORMA_RECEBIMENTO).optional(),
  contaBancariaDestino: z.string().optional().nullable(),
  situacao: z.enum(SITUACAO_RECEBIMENTO_FINANCEIRO).optional(),
  observacoes: z.string().optional().nullable(),
  culturaGrao: z.enum(TIPO_COLHEITA).optional().nullable(),
  quantidadeGrao: optionalDecimalField(),
  unidadeMedidaGrao: z.enum(UNIDADE_MEDIDA_GRAO).optional().nullable(),
  localId: z.coerce.number().int().optional().nullable(),
  dataRecebimentoGrao: optionalDateField(),
});
