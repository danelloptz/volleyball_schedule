// server/src/routes/teamRoutes.js
import { Router } from 'express';
import { getTeams, getTeamById, createTeam, updateTeam, deleteTeam } from '../controllers/teamController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getTeams);
router.get('/:id', getTeamById);

router.post('/', authenticateAdmin, createTeam);
router.put('/:id', authenticateAdmin, updateTeam);
router.delete('/:id', authenticateAdmin, deleteTeam);

export default router;