import { Router } from 'express';
import * as enums from '../lib/enums.js';

const router = Router();
router.get('/enums', (req, res) => res.json(enums));

export default router;
