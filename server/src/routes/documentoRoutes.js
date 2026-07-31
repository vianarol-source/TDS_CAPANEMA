import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import * as controller from '../controllers/documentoController.js';

const router = Router();
router.get('/', controller.list);
router.get('/:id/arquivo', controller.getFile);
router.post('/', upload.single('arquivo'), controller.create);
router.delete('/:id', controller.remove);

export default router;
