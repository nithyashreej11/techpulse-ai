import { Router } from 'express';
import { getTopics, getTopicBySlug, markTopicComplete } from '../controllers/learningController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/topics', getTopics);
router.get('/topics/:slug', getTopicBySlug);
router.post('/topics/:slug/complete', authenticateJWT, markTopicComplete);

export default router;
