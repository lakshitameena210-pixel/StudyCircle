import { Router } from 'express';
import { getProfile, updateProfile, uploadAvatar } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadAvatarFile } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);
router.get('/me', getProfile);
router.put('/me', uploadAvatarFile.single('avatar'), updateProfile);
router.post('/me/avatar', uploadAvatarFile.single('avatar'), uploadAvatar);

export default router;
