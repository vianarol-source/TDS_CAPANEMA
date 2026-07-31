import { Router } from 'express';
import { busca } from '../controllers/buscaController.js';

const router = Router();
router.get('/', busca);

export default router;
