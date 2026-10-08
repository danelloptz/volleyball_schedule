// server/src/routes/adminRoutes.js
import { Router } from 'express';
import {
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getSystemLogs,
  clearLogs,
} from '../controllers/adminController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = Router();

// Все маршруты администратора защищены мидлваром аутентификации
router.use(authenticateAdmin);

// Дашборд и общая статистика
router.get('/stats', getDashboardStats);

// Управление пользователями
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

// Системные логи
router.get('/logs', getSystemLogs);
router.delete('/logs', clearLogs);

export default router;