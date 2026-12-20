import { Router } from 'express';
import {
  createResume,
  createVersion,
  deleteResume,
  duplicateResume,
  getResume,
  listResumes,
  listVersions,
  restoreVersion,
  updateResume,
} from '../controllers/resume.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/', listResumes);
router.post('/', createResume);
router.get('/:id', getResume);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/duplicate', duplicateResume);
router.post('/:id/version', createVersion);
router.get('/:id/versions', listVersions);
router.post('/:id/versions/:versionId/restore', restoreVersion);

export default router;
