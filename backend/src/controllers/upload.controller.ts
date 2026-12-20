import type { Response } from 'express';
import { UploadedAsset } from '../models/UploadedAsset';
import { getPublicFileUrl } from '../services/storage.service';
import { asyncHandler, AppError } from '../utils/errors';
import type { AuthRequest } from '../middleware/auth';

export const uploadAsset = asyncHandler(async (req: AuthRequest, res: Response) => {
  const file = (req as any).file;
  if (!file) throw new AppError('No file uploaded.', 400);

  const purpose = req.body?.purpose || 'profile-photo';
  const url = getPublicFileUrl(file.filename);

  const asset = await UploadedAsset.create({
    userId: req.user!.id,
    originalName: file.originalname,
    storedName: file.filename,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    url,
    purpose,
    storageDriver: 'local',
  });

  res.status(201).json({ success: true, data: { asset, url } });
});
