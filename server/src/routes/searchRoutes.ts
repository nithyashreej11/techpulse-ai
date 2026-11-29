import { Router } from 'express';
import { globalSearch, synthesizeSearch } from '../controllers/searchController';
import { aiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/', globalSearch);
router.post('/synthesize', aiRateLimiter, synthesizeSearch);

export default router;
