import { createCrudController } from '../lib/crudFactory.js';
import { buildCrudRoutes } from '../lib/crudRoutes.js';
import { localArmazenagemSchema } from '../validators/localArmazenagemSchema.js';

export const controller = createCrudController('localArmazenagem', {
  schema: localArmazenagemSchema,
  searchFields: ['nome'],
  orderBy: { nome: 'asc' },
});

export default buildCrudRoutes(controller);
