import type { Response } from 'express';
import { UserProfile } from '../models/UserProfile';
import { AIUsageLog } from '../models/AIUsageLog';
import { JobDescription } from '../models/JobDescription';
import {
  analyzeResume,
  improveExperienceBullet,
  improveSummary,
  matchJobDescription,
  suggestSkillsFromProfile,
} from '../services/ai.service';
import { asyncHandler, AppError } from '../utils/errors';
import type { AuthRequest } from '../middleware/auth';

export const aiImproveSummary = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await improveSummary(req.body || {});
  await AIUsageLog.create({ userId: req.user!.id, action: 'improve-summary', provider: result.provider, success: true });
  res.json({ success: true, data: result });
});

export const aiImproveExperience = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await improveExperienceBullet(req.body || {});
  await AIUsageLog.create({ userId: req.user!.id, action: 'improve-experience', provider: result.provider, success: true });
  res.json({ success: true, data: result });
});

export const aiSuggestSkills = asyncHandler(async (req: AuthRequest, res: Response) => {
  const profile = req.body?.profile || (await UserProfile.findOne({ userId: req.user!.id }).lean()) || {};
  const result = suggestSkillsFromProfile(profile);
  await AIUsageLog.create({ userId: req.user!.id, action: 'suggest-skills', provider: result.provider, success: true });
  res.json({ success: true, data: result });
});

export const aiAnalyzeResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const content = req.body?.content || (await UserProfile.findOne({ userId: req.user!.id }).lean()) || {};
  const result = analyzeResume(content);
  await AIUsageLog.create({ userId: req.user!.id, action: 'analyze-resume', provider: result.provider, success: true });
  res.json({ success: true, data: result });
});

export const aiJobMatch = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, company, description, profile: customProfile } = req.body || {};
  if (!description || String(description).trim().length < 25) {
    throw new AppError('Please paste a job description (at least 25 characters).', 400);
  }
  const profile = customProfile || (await UserProfile.findOne({ userId: req.user!.id }).lean()) || {};
  const result = matchJobDescription(profile, String(description), title);

  await JobDescription.create({
    userId: req.user!.id,
    title: title || 'Target Position',
    company: company || '',
    description: String(description).slice(0, 10000),
    extractedKeywords: result.extractedKeywords,
    matchScore: result.score,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
  });

  await AIUsageLog.create({ userId: req.user!.id, action: 'job-match', provider: result.provider, success: true });
  res.json({ success: true, data: result });
});

export const listJobMatches = asyncHandler(async (req: AuthRequest, res: Response) => {
  const jobs = await JobDescription.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(20).lean();
  res.json({ success: true, data: { jobs } });
});
