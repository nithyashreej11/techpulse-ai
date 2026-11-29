import { Router } from 'express';
import { getArticles, getArticleById, triggerIngestion, getCategories } from '../controllers/newsController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/categories', getCategories);
router.get('/', getArticles);
router.get('/:id', getArticleById);
router.post('/ingest', (req, res, next) => {
  // Allow webhook with x-cron-secret header without JWT, else require JWT
  if (req.headers['x-cron-secret']) {
    return next();
  }
  return authenticateJWT(req as any, res, next);
}, triggerIngestion);

export default router;
