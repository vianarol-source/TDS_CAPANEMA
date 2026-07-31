import { Router } from 'express';

export function buildCrudRoutes(controller) {
  const router = Router();
  router.get('/', controller.list);
  router.get('/lixeira', controller.trash);
  router.get('/:id', controller.getOne);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  router.post('/:id/restaurar', controller.restore);
  return router;
}
