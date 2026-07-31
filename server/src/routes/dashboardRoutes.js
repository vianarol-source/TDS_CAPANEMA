import { Router } from 'express';
import { resumo } from '../controllers/dashboardController.js';

const router = Router();
router.get('/', resumo);

export default router;
