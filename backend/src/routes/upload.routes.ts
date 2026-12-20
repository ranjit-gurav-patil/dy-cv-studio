import { Router } from 'express';
import { uploadAsset } from '../controllers/upload.controller';
import { requireAuth } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();
router.post('/', requireAuth, uploadSingle, uploadAsset);

export default router;
