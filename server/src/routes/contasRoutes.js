import { Router } from 'express';
import { contasAPagar, contasAReceber } from '../controllers/contasController.js';

const router = Router();
router.get('/a-pagar', contasAPagar);
router.get('/a-receber', contasAReceber);

export default router;
