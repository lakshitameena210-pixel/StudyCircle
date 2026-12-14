import { Router } from 'express';
import {
  addUpvote,
  deleteMessage,
  getMessagesByGroup,
  postMessage,
  removeUpvote,
} from '../controllers/messageController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/:groupId', optionalAuth, getMessagesByGroup);
router.post('/:groupId', protect, postMessage);
router.delete('/:messageId', protect, deleteMessage);
router.post('/:messageId/upvote', protect, addUpvote);
router.delete('/:messageId/upvote', protect, removeUpvote);

export default router;
