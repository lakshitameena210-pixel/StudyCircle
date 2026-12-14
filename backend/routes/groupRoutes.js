import { Router } from 'express';
import {
  createGroup,
  getCreatedGroups,
  getGroupById,
  getGroups,
  getJoinedGroups,
  joinGroup,
  leaveGroup,
} from '../controllers/groupController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getGroups);
router.post('/', protect, createGroup);
router.get('/created', protect, getCreatedGroups);
router.get('/joined', protect, getJoinedGroups);
router.get('/:id', optionalAuth, getGroupById);
router.post('/:id/join', protect, joinGroup);
router.post('/:id/leave', protect, leaveGroup);

export default router;
