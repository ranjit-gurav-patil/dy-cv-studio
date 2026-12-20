import type { Response } from 'express';
import { User } from '../models/User';
import { Resume } from '../models/Resume';
import { DownloadHistory } from '../models/DownloadHistory';
import { Template } from '../models/Template';
import { TemplateCategory } from '../models/TemplateCategory';
import { AuditLog } from '../models/AuditLog';
import { AdminSetting } from '../models/AdminSetting';
import { Notification } from '../models/Notification';
import { recordAudit } from '../services/audit.service';
import { asyncHandler, AppError } from '../utils/errors';
import { escapeRegex } from '../utils/crypto';
import type { AuthRequest } from '../middleware/auth';

/**
 * NOTE: Administrators never receive private user CV content payloads.
 * Only aggregate analytics, metadata, and account governance controls are exposed.
 */
export const adminDashboard = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsers,
    newUsers7d,
    totalResumes,
    totalDownloads,
    oauthGoogle,
    oauthLinkedin,
    activeTemplates,
    popularTemplates,
    recentDownloads30d,
  ] = await Promise.all([
    User.countDocuments({ deletedAt: null }),
    User.countDocuments({ deletedAt: null, lastLoginAt: { $gte: monthAgo } }),
    User.countDocuments({ deletedAt: null, createdAt: { $gte: weekAgo } }),
    Resume.countDocuments({ deletedAt: null }),
    DownloadHistory.countDocuments({}),
    User.countDocuments({ authProviders: 'google' }),
    User.countDocuments({ authProviders: 'linkedin' }),
    Template.countDocuments({ isActive: true }),
    Template.find().sort({ usageCount: -1, popularity: -1 }).limit(8).select('templateId name categoryLabel usageCount popularity featured isActive'),
    DownloadHistory.countDocuments({ createdAt: { $gte: monthAgo } }),
  ]);

  res.json({
    success: true,
    data: {
      metrics: {
        totalUsers,
        activeUsers,
        newUsers7d,
        totalResumes,
        totalDownloads,
        recentDownloads30d,
        activeTemplates,
        oauthStats: { google: oauthGoogle, linkedin: oauthLinkedin },
      },
      popularTemplates,
    },
  });
});

export const listUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(5, Number(req.query.limit || 20)));
  const q = String(req.query.q || '').trim();
  const status = String(req.query.status || '');

  const filter: Record<string, any> = { deletedAt: null };
  if (status === 'active' || status === 'suspended') filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ email: rx }, { firstName: rx }, { lastName: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('firstName lastName email role status emailVerified authProviders country lastLoginAt createdAt')
      .lean(),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: { users, page, limit, total, totalPages: Math.ceil(total / limit) } });
});

export const updateUserStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  if (status !== 'active' && status !== 'suspended') {
    throw new AppError('Status must be active or suspended', 400);
  }
  if (req.params.id === req.user!.id) {
    throw new AppError('You cannot suspend your own administrator account.', 400);
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { new: true }
  ).select('firstName lastName email role status');

  if (!user) throw new AppError('User not found', 404);

  await recordAudit({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: status === 'suspended' ? 'ADMIN_SUSPEND_USER' : 'ADMIN_ACTIVATE_USER',
    targetType: 'User',
    targetId: String(user._id),
    ip: req.ip,
  });

  res.json({ success: true, data: { user } });
});

export const adminListTemplates = asyncHandler(async (req: AuthRequest, res: Response) => {
  const templates = await Template.find().sort({ category: 1, popularity: -1 }).lean();
  res.json({ success: true, data: { templates } });
});

export const adminCreateTemplate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tpl = await Template.create(req.body);
  await recordAudit({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: 'admin',
    action: 'ADMIN_CREATE_TEMPLATE',
    targetType: 'Template',
    targetId: String(tpl._id),
    ip: req.ip,
  });
  res.status(201).json({ success: true, data: { template: tpl } });
});

export const adminUpdateTemplate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tpl = await Template.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
  if (!tpl) throw new AppError('Template not found', 404);
  await recordAudit({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: 'admin',
    action: 'ADMIN_UPDATE_TEMPLATE',
    targetType: 'Template',
    targetId: String(tpl._id),
    ip: req.ip,
  });
  res.json({ success: true, data: { template: tpl } });
});

export const adminDeleteTemplate = asyncHandler(async (req: AuthRequest, res: Response) => {
  await Template.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Template removed.' });
});

export const adminCrudCategories = {
  list: asyncHandler(async (_req: AuthRequest, res: Response) => {
    const categories = await TemplateCategory.find().sort({ order: 1 }).lean();
    res.json({ success: true, data: { categories } });
  }),
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await TemplateCategory.create(req.body);
    res.status(201).json({ success: true, data: { category } });
  }),
  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await TemplateCategory.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!category) throw new AppError('Category not found', 404);
    res.json({ success: true, data: { category } });
  }),
  remove: asyncHandler(async (req: AuthRequest, res: Response) => {
    await TemplateCategory.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Category removed.' });
  }),
};

export const listAuditLogs = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = 30;
  const [logs, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditLog.countDocuments({}),
  ]);
  res.json({ success: true, data: { logs, total, page } });
});

export const getAdminSettings = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const settings = await AdminSetting.find().lean();
  const map: Record<string, any> = {};
  settings.forEach((s) => (map[s.key] = s.value));
  res.json({ success: true, data: { settings: map } });
});

export const updateAdminSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { key, value } = req.body;
  if (!key) throw new AppError('Setting key required', 400);
  const setting = await AdminSetting.findOneAndUpdate(
    { key },
    { $set: { value, updatedBy: req.user!.id } },
    { new: true, upsert: true }
  );
  res.json({ success: true, data: { setting } });
});

export const createAnnouncement = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, message, type = 'announcement' } = req.body;
  if (!title || !message) throw new AppError('Title and message required', 400);
  const note = await Notification.create({ userId: null, title, message, type });
  res.status(201).json({ success: true, data: { announcement: note } });
});

export const listAnnouncements = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const announcements = await Notification.find({ userId: null }).sort({ createdAt: -1 }).limit(10).lean();
  res.json({ success: true, data: { announcements } });
});
