import { Router } from 'express';
import {
  cancelRsvpSession,
  createSession,
  getSessions,
  getSessionsByGroup,
  rsvpSession,
} from '../controllers/sessionController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getSessions);
router.post('/', protect, createSession);
router.get('/group/:groupId', optionalAuth, getSessionsByGroup);
router.post('/:id/rsvp', protect, rsvpSession);
router.delete('/:id/rsvp', protect, cancelRsvpSession);

export default router;
