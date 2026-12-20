import type { Request, Response } from 'express';
import { Template } from '../models/Template';
import { TemplateCategory } from '../models/TemplateCategory';
import { UserFavorite } from '../models/UserFavorite';
import { asyncHandler, AppError } from '../utils/errors';
import { escapeRegex } from '../utils/crypto';
import type { AuthRequest } from '../middleware/auth';

export const listTemplates = asyncHandler(async (req: Request, res: Response) => {
  const { q, category, industry, level, ats, sort } = req.query as Record<string, string>;
  const filter: Record<string, any> = { isActive: true };
  if (category && category !== 'all') filter.category = category;
  if (industry && industry !== 'all') filter.industries = industry;
  if (level && level !== 'all') filter.experienceLevels = level;
  if (ats && ats !== 'all') filter.atsClassification = ats;
  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { tags: rx }, { categoryLabel: rx }];
  }

  let sortOpt: Record<string, 1 | -1> = { popularity: -1, createdAt: -1 };
  if (sort === 'newest') sortOpt = { isNewTemplate: -1, createdAt: -1 };
  else if (sort === 'name') sortOpt = { name: 1 };

  const templates = await Template.find(filter).sort(sortOpt).lean();
  res.json({ success: true, data: { templates, total: templates.length } });
});

export const getTemplate = asyncHandler(async (req: Request, res: Response) => {
  const tpl = await Template.findOne({
    $or: [{ templateId: req.params.id }, { slug: req.params.id }],
    isActive: true,
  }).lean();
  if (!tpl) throw new AppError('Template not found', 404);
  res.json({ success: true, data: { template: tpl } });
});

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await TemplateCategory.find({ isActive: true }).sort({ order: 1 }).lean();
  res.json({ success: true, data: { categories } });
});

export const listFeatured = asyncHandler(async (_req: Request, res: Response) => {
  const templates = await Template.find({ isActive: true, featured: true }).sort({ popularity: -1 }).limit(16).lean();
  res.json({ success: true, data: { templates } });
});

export const listFavorites = asyncHandler(async (req: AuthRequest, res: Response) => {
  const favs = await UserFavorite.find({ userId: req.user!.id }).lean();
  res.json({ success: true, data: { favoriteIds: favs.map((f) => f.templateId) } });
});

export const toggleFavorite = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { templateId } = req.params;
  const existing = await UserFavorite.findOne({ userId: req.user!.id, templateId });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, data: { favorited: false, templateId } });
  }
  await UserFavorite.create({ userId: req.user!.id, templateId });
  res.json({ success: true, data: { favorited: true, templateId } });
});
