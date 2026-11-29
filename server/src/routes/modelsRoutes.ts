import { Router } from 'express';
import { getModels, getModelById, compareModels } from '../controllers/modelsController';

const router = Router();

router.get('/compare', compareModels);
router.get('/', getModels);
router.get('/:id', getModelById);

export default router;
