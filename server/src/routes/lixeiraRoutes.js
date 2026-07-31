import { Router } from 'express';
import { listar, restaurar } from '../controllers/lixeiraController.js';

const router = Router();
router.get('/', listar);
router.post('/:tipo/:id/restaurar', restaurar);

export default router;
