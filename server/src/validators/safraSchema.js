import { z } from 'zod';
import { dateField, optionalDateField } from './common.js';

export const safraSchema = z.object({
  nome: z.string().min(1),
  dataInicio: dateField(),
  dataFim: optionalDateField(),
  observacoes: z.string().optional().nullable(),
});
