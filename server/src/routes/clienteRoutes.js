import { createCrudController } from '../lib/crudFactory.js';
import { buildCrudRoutes } from '../lib/crudRoutes.js';
import { clienteSchema } from '../validators/clienteSchema.js';

export const controller = createCrudController('cliente', {
  schema: clienteSchema,
  searchFields: ['nome', 'cpfCnpj', 'propriedadeLocalidade', 'cidade'],
  orderBy: { nome: 'asc' },
});

export default buildCrudRoutes(controller);
