import { Router } from 'express';
import {
  addActivityLog,
  createGoal,
  deleteGoal,
  getActivityLogs,
  getGoals,
  getProgressSummary,
  getWeeklyActivity,
  toggleGoal,
  updateGoal,
} from '../controllers/progressController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/summary', getProgressSummary);
router.get('/weekly', getWeeklyActivity);
router.get('/goals', getGoals);
router.post('/goals', createGoal);
router.patch('/goals/:id', updateGoal);
router.patch('/goals/:id/toggle', toggleGoal);
router.delete('/goals/:id', deleteGoal);
router.get('/logs', getActivityLogs);
router.post('/logs', addActivityLog);

export default router;
