import { Router } from 'express';
import { createTheme, deleteTheme, listThemes, updateTheme } from '../controllers/theme.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);
router.get('/', listThemes);
router.post('/', createTheme);
router.put('/:id', updateTheme);
router.delete('/:id', deleteTheme);

export default router;
