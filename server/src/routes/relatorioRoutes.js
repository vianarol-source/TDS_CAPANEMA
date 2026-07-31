import { Router } from 'express';
import { geral, porCultura, porCliente, porCategoria } from '../controllers/relatorioController.js';

const router = Router();
router.get('/geral', geral);
router.get('/por-cultura', porCultura);
router.get('/por-cliente', porCliente);
router.get('/por-categoria', porCategoria);

export default router;
