import type { Response } from 'express';
import { UserProfile } from '../models/UserProfile';
import { calculateProfileCompletion } from '../services/completion.service';
import { asyncHandler, AppError } from '../utils/errors';
import type { AuthRequest } from '../middleware/auth';

const PROFILE_KEYS = [
  'personalInfo',
  'summary',
  'summaryVersions',
  'experiences',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'languages',
  'additionalSections',
  'customSections',
  'sectionMeta',
];

async function ensureProfile(userId: string) {
  let profile = await UserProfile.findOne({ userId });
  if (!profile) {
    profile = await UserProfile.create({
      userId,
      personalInfo: { otherSocials: [], hiddenFields: [] },
      summary: { id: 'default', label: 'Primary Summary', keyStrengths: [], isDefault: true },
    });
  }
  return profile;
}

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const profile = await ensureProfile(req.user!.id);
  const completion = calculateProfileCompletion(profile.toObject());
  if (profile.completionPercentage !== completion.percentage) {
    profile.completionPercentage = completion.percentage;
    await profile.save();
  }
  res.json({ success: true, data: { profile, completion } });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const profile = await ensureProfile(req.user!.id);
  for (const key of PROFILE_KEYS) {
    if (req.body[key] !== undefined) {
      (profile as any)[key] = req.body[key];
      profile.markModified(key);
    }
  }
  if (req.body.clearImportedPendingReview) {
    profile.importedPendingReview = null;
  }
  const completion = calculateProfileCompletion(profile.toObject());
  profile.completionPercentage = completion.percentage;
  await profile.save();
  res.json({ success: true, data: { profile, completion } });
});

export const patchProfile = updateProfile;

export const clearProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const profile = await UserProfile.findOneAndUpdate(
    { userId: req.user!.id },
    {
      $set: {
        summaryVersions: [],
        experiences: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        achievements: [],
        languages: [],
        additionalSections: {},
        customSections: [],
        completionPercentage: 10,
      },
    },
    { new: true }
  );
  if (!profile) throw new AppError('Profile not found', 404);
  res.json({ success: true, data: { profile } });
});

export const importProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const payload = req.body?.data || req.body;
  if (!payload || typeof payload !== 'object') {
    throw new AppError('Invalid JSON profile payload', 400);
  }
  const profile = await ensureProfile(req.user!.id);
  const mode = req.body?.mode === 'replace' ? 'replace' : 'merge';

  for (const key of PROFILE_KEYS) {
    if (payload[key] === undefined) continue;
    if (mode === 'replace') {
      (profile as any)[key] = payload[key];
    } else if (Array.isArray(payload[key]) && Array.isArray((profile as any)[key])) {
      (profile as any)[key] = [...(profile as any)[key], ...payload[key]];
    } else if (typeof payload[key] === 'object' && !Array.isArray(payload[key])) {
      (profile as any)[key] = { ...((profile as any)[key] || {}), ...payload[key] };
    } else {
      (profile as any)[key] = payload[key];
    }
    profile.markModified(key);
  }

  profile.importedPendingReview = null;
  const completion = calculateProfileCompletion(profile.toObject());
  profile.completionPercentage = completion.percentage;
  await profile.save();

  res.json({ success: true, data: { profile, completion } });
});
