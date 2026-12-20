import { Router } from 'express';
import {
  getTemplate,
  listCategories,
  listFavorites,
  listFeatured,
  listTemplates,
  toggleFavorite,
} from '../controllers/template.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.get('/', listTemplates);
router.get('/categories', listCategories);
router.get('/featured', listFeatured);
router.get('/favorites/mine', requireAuth, listFavorites);
router.post('/favorites/:templateId', requireAuth, toggleFavorite);
router.get('/:id', getTemplate);

export default router;
