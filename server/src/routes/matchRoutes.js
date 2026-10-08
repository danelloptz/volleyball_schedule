// server/src/routes/matchRoutes.js
import { Router } from 'express';
import {
  getMatches,
  getMatchById,
  createMatch,
  startMatch,
  updateLiveScore,
  finishSet,
  editMatchResult,
  deleteMatch,
} from '../controllers/matchController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getMatches);
router.get('/:id', getMatchById);

router.post('/', authenticateAdmin, createMatch);
router.post('/:id/start', authenticateAdmin, startMatch);
router.post('/:id/score', authenticateAdmin, updateLiveScore);
router.post('/:id/finish-set', authenticateAdmin, finishSet);
router.put('/:id/result', authenticateAdmin, editMatchResult);
router.delete('/:id', authenticateAdmin, deleteMatch);

export default router;