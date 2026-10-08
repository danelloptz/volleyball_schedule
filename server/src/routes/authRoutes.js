// server/src/routes/authRoutes.js
import { Router } from 'express';
import { login, logout, checkAuth } from '../controllers/authController.js';

const router = Router();
router.post('/login', login);
router.post('/logout', logout);
router.get('/check', checkAuth);
export default router;