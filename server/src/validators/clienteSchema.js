import { z } from 'zod';
import { FORMA_PAGAMENTO_CLIENTE } from '../lib/enums.js';
import { optionalDecimalField } from './common.js';

export const clienteSchema = z.object({
  nome: z.string().min(1),
  cpfCnpj: z.string().optional().nullable(),
  enderecoCompleto: z.string().optional().nullable(),
  cidade: z.string().optional().nullable(),
  estado: z.string().optional().nullable(),
  contato: z.string().optional().nullable(),
  inscricaoEstadualCadPro: z.string().optional().nullable(),
  propriedadeLocalidade: z.string().optional().nullable(),
  observacoes: z.string().optional().nullable(),
  valorCombinadoPorAlqueire: optionalDecimalField(),
  formaPagamentoCombinada: z.enum(FORMA_PAGAMENTO_CLIENTE).optional().nullable(),
});
