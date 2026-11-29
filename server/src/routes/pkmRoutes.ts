import { Router } from 'express';
import {
  getProgress,
  toggleBookmarkArticle,
  toggleSaveTopic,
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from '../controllers/pkmController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.get('/progress', getProgress);
router.post('/bookmarks/article/:articleId', toggleBookmarkArticle);
router.post('/bookmarks/topic/:slug', toggleSaveTopic);

// Notes
router.get('/notes', getNotes);
router.post('/notes', createNote);
router.put('/notes/:id', updateNote);
router.delete('/notes/:id', deleteNote);

export default router;
