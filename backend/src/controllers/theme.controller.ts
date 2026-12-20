import type { Response } from 'express';
import { CustomTheme } from '../models/CustomTheme';
import { asyncHandler, AppError } from '../utils/errors';
import type { AuthRequest } from '../middleware/auth';

export const listThemes = asyncHandler(async (req: AuthRequest, res: Response) => {
  const themes = await CustomTheme.find({ userId: req.user!.id }).sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data: { themes } });
});

export const createTheme = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, description, design } = req.body;
  if (!name || !design) throw new AppError('Theme name and design configuration are required', 400);
  const theme = await CustomTheme.create({ userId: req.user!.id, name, description: description || '', design });
  res.status(201).json({ success: true, data: { theme } });
});

export const updateTheme = asyncHandler(async (req: AuthRequest, res: Response) => {
  const theme = await CustomTheme.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    { $set: { name: req.body.name, description: req.body.description, design: req.body.design } },
    { new: true }
  );
  if (!theme) throw new AppError('Theme not found', 404);
  res.json({ success: true, data: { theme } });
});

export const deleteTheme = asyncHandler(async (req: AuthRequest, res: Response) => {
  const theme = await CustomTheme.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
  if (!theme) throw new AppError('Theme not found', 404);
  res.json({ success: true, message: 'Theme deleted.' });
});
