import { Router } from 'express';
import * as controller from '../controllers/recebimentoController.js';

const router = Router();
router.get('/', controller.list);
router.get('/lixeira', controller.trash);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
router.post('/:id/restaurar', controller.restore);

export default router;
