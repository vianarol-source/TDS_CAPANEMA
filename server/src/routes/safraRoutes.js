import { createCrudController } from '../lib/crudFactory.js';
import { buildCrudRoutes } from '../lib/crudRoutes.js';
import { safraSchema } from '../validators/safraSchema.js';
import { safraResumo } from '../controllers/safraController.js';

export const controller = createCrudController('safra', {
  schema: safraSchema,
  searchFields: ['nome'],
  orderBy: { dataInicio: 'desc' },
});

const router = buildCrudRoutes(controller);
router.get('/:id/resumo', safraResumo);

export default router;
