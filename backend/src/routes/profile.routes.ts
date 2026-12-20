import { Router } from 'express';
import { clearProfile, getProfile, importProfile, patchProfile, updateProfile } from '../controllers/profile.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/', getProfile);
router.put('/', updateProfile);
router.patch('/', patchProfile);
router.delete('/', clearProfile);
router.post('/import', importProfile);

export default router;
