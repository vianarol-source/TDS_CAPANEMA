import { z } from 'zod';

export const localArmazenagemSchema = z.object({
  nome: z.string().min(1),
  enderecoOpcional: z.string().optional().nullable(),
});
