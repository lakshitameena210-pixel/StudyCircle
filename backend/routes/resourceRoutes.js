import { Router } from 'express';
import {
  addFavouriteResource,
  downloadResource,
  getFavouriteResources,
  getResourceById,
  getResources,
  removeFavouriteResource,
  uploadResource,
} from '../controllers/resourceController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { uploadResourceFile } from '../middleware/uploadMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getResources);
router.post('/', protect, uploadResourceFile.single('file'), uploadResource);
router.get('/favourites', protect, getFavouriteResources);
router.get('/:id', optionalAuth, getResourceById);
router.get('/:id/download', optionalAuth, downloadResource);
router.post('/:id/favourite', protect, addFavouriteResource);
router.delete('/:id/favourite', protect, removeFavouriteResource);

export default router;
