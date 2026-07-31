import { z } from 'zod';
import { TIPO_COLHEITA, UNIDADE_MEDIDA_GRAO } from '../lib/enums.js';
import { decimalField, optionalDecimalField, dateField } from './common.js';

export const vendaGraoSchema = z.object({
  data: dateField(),
  localId: z.coerce.number().int(),
  tipoGrao: z.enum(TIPO_COLHEITA),
  quantidade: decimalField(),
  unidadeMedida: z.enum(UNIDADE_MEDIDA_GRAO),
  valorPorUnidade: decimalField(),
  valorTotal: optionalDecimalField(),
  observacoes: z.string().optional().nullable(),
  safraId: z.coerce.number().int().optional().nullable(),
});
