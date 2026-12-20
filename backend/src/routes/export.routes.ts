import { Router } from 'express';
import { exportDocx, exportHistory, exportPdf } from '../controllers/export.controller';
import { requireAuth } from '../middleware/auth';
import { exportLimiter } from '../middleware/rateLimit';

const router = Router();
router.use(requireAuth);
router.post('/pdf', exportLimiter, exportPdf);
router.post('/docx', exportLimiter, exportDocx);
router.get('/history', exportHistory);

export default router;
