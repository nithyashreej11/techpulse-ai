import { Router } from 'express';
import { getJobOpportunities, getJobById } from '../controllers/careerController';

const router = Router();

router.get('/', getJobOpportunities);
router.get('/:id', getJobById);

export default router;
