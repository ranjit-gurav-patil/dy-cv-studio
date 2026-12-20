import { Router } from 'express';
import {
  adminCreateTemplate,
  adminCrudCategories,
  adminDashboard,
  adminDeleteTemplate,
  adminListTemplates,
  adminUpdateTemplate,
  createAnnouncement,
  getAdminSettings,
  listAnnouncements,
  listAuditLogs,
  listUsers,
  updateAdminSettings,
  updateUserStatus,
} from '../controllers/admin.controller';
import { requireAdmin, requireAuth } from '../middleware/auth';

const router = Router();
router.get('/announcements/public', listAnnouncements);

router.use(requireAuth, requireAdmin);
router.get('/dashboard', adminDashboard);
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);

router.get('/templates', adminListTemplates);
router.post('/templates', adminCreateTemplate);
router.put('/templates/:id', adminUpdateTemplate);
router.delete('/templates/:id', adminDeleteTemplate);

router.get('/categories', adminCrudCategories.list);
router.post('/categories', adminCrudCategories.create);
router.put('/categories/:id', adminCrudCategories.update);
router.delete('/categories/:id', adminCrudCategories.remove);

router.get('/audit-logs', listAuditLogs);
router.get('/settings', getAdminSettings);
router.put('/settings', updateAdminSettings);
router.post('/announcements', createAnnouncement);

export default router;
