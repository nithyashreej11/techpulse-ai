import { Router } from 'express';
import { getDailyDiscovery, submitQuiz } from '../controllers/discoveryController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/today', getDailyDiscovery);
router.post('/:slug/quiz', authenticateJWT, submitQuiz);

export default router;
