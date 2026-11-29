import { Router } from 'express';
import { getThreads, createThread, getThreadById, sendMessage, deleteThread } from '../controllers/chatController';
import { authenticateJWT } from '../middleware/auth';
import { aiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.use(authenticateJWT);

router.get('/threads', getThreads);
router.post('/threads', createThread);
router.get('/threads/:id', getThreadById);
router.post('/threads/:id/message', aiRateLimiter, sendMessage);
router.delete('/threads/:id', deleteThread);

export default router;
