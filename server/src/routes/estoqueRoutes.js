import { Router } from 'express';
import { saldos, movimentacoes, resumoPorCultura } from '../controllers/estoqueController.js';
import * as vendaController from '../controllers/vendaGraoController.js';

const router = Router();
router.get('/saldos', saldos);
router.get('/movimentacoes', movimentacoes);
router.get('/resumo', resumoPorCultura);

router.get('/vendas', vendaController.list);
router.get('/vendas/lixeira', vendaController.trash);
router.get('/vendas/:id', vendaController.getOne);
router.post('/vendas', vendaController.create);
router.put('/vendas/:id', vendaController.update);
router.delete('/vendas/:id', vendaController.remove);
router.post('/vendas/:id/restaurar', vendaController.restore);

export default router;
