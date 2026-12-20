import type { Response } from 'express';
import { Resume } from '../models/Resume';
import { ResumeVersion } from '../models/ResumeVersion';
import { UserProfile } from '../models/UserProfile';
import { Template } from '../models/Template';
import { asyncHandler, AppError } from '../utils/errors';
import { slugify } from '../utils/crypto';
import type { AuthRequest } from '../middleware/auth';

export const listResumes = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resumes = await Resume.find({ userId: req.user!.id, deletedAt: null })
    .sort({ updatedAt: -1 })
    .select('title targetRole targetCompany templateId versionNumber lastSavedAt downloadCount createdAt updatedAt content.personalInfo.firstName content.personalInfo.lastName content.personalInfo.professionalTitle');
  res.json({ success: true, data: { resumes } });
});

export const createResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, targetRole, targetCompany, templateId, design, content } = req.body;
  if (!title) throw new AppError('Resume title is required', 400);

  let initialContent = content;
  if (!initialContent) {
    const profile = await UserProfile.findOne({ userId: req.user!.id }).lean();
    initialContent = profile
      ? {
          personalInfo: profile.personalInfo || { otherSocials: [], hiddenFields: [] },
          summary: profile.summary || { id: 'default', label: 'Primary Summary', keyStrengths: [] },
          summaryVersions: profile.summaryVersions || [],
          experiences: profile.experiences || [],
          education: profile.education || [],
          skills: profile.skills || [],
          projects: profile.projects || [],
          certifications: profile.certifications || [],
          achievements: profile.achievements || [],
          languages: profile.languages || [],
          additionalSections: profile.additionalSections || {},
          customSections: profile.customSections || [],
          sectionMeta: profile.sectionMeta || {},
        }
      : {
          personalInfo: { firstName: req.user!.firstName, lastName: req.user!.lastName, email: req.user!.email, otherSocials: [], hiddenFields: [] },
          summary: { id: 'default', label: 'Primary Summary', keyStrengths: [] },
          summaryVersions: [], experiences: [], education: [], skills: [], projects: [],
          certifications: [], achievements: [], languages: [], additionalSections: {}, customSections: [],
        };
  }

  let initialDesign = design;
  if (!initialDesign && templateId) {
    const tpl = await Template.findOne({ templateId }).lean();
    if (tpl?.defaultDesign && Object.keys(tpl.defaultDesign).length > 0) {
      initialDesign = tpl.defaultDesign;
    }
    await Template.updateOne({ templateId }, { $inc: { usageCount: 1 } }).catch(() => undefined);
  }

  const resume = await Resume.create({
    userId: req.user!.id,
    title,
    slug: slugify(title),
    targetRole: targetRole || '',
    targetCompany: targetCompany || '',
    templateId: templateId || 'classic-01',
    content: initialContent,
    design: initialDesign || {},
    versionNumber: 1,
    lastSavedAt: new Date(),
  });

  res.status(201).json({ success: true, data: { resume } });
});

export const getResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user!.id, deletedAt: null });
  if (!resume) throw new AppError('Resume not found', 404);
  res.json({ success: true, data: { resume } });
});

export const updateResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user!.id, deletedAt: null });
  if (!resume) throw new AppError('Resume not found', 404);

  const allowed = ['title', 'targetRole', 'targetCompany', 'templateId', 'content', 'design'];
  for (const k of allowed) {
    if (req.body[k] !== undefined) {
      (resume as any)[k] = req.body[k];
      if (k === 'content' || k === 'design') resume.markModified(k);
    }
  }
  resume.lastSavedAt = new Date();
  await resume.save();

  res.json({ success: true, data: { resume } });
});

export const deleteResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id, deletedAt: null },
    { $set: { deletedAt: new Date() } },
    { new: true }
  );
  if (!resume) throw new AppError('Resume not found', 404);
  res.json({ success: true, message: 'Resume deleted.' });
});

export const duplicateResume = asyncHandler(async (req: AuthRequest, res: Response) => {
  const source = await Resume.findOne({ _id: req.params.id, userId: req.user!.id, deletedAt: null }).lean();
  if (!source) throw new AppError('Resume not found', 404);

  const copy = await Resume.create({
    userId: req.user!.id,
    title: `${source.title} (Copy)`,
    slug: slugify(`${source.title}-copy`),
    targetRole: source.targetRole,
    targetCompany: source.targetCompany,
    templateId: source.templateId,
    content: source.content,
    design: source.design,
    versionNumber: 1,
    lastSavedAt: new Date(),
  });

  res.status(201).json({ success: true, data: { resume: copy } });
});

export const createVersion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user!.id, deletedAt: null });
  if (!resume) throw new AppError('Resume not found', 404);

  const nextNum = (resume.versionNumber || 1) + 1;
  const version = await ResumeVersion.create({
    resumeId: resume._id,
    userId: req.user!.id,
    versionNumber: resume.versionNumber || 1,
    label: req.body?.label || `Version ${resume.versionNumber || 1}`,
    templateId: resume.templateId,
    content: resume.content,
    design: resume.design,
  });

  resume.versionNumber = nextNum;
  await resume.save();

  res.status(201).json({ success: true, data: { version, versionNumber: nextNum } });
});

export const listVersions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.user!.id, deletedAt: null }).select('_id');
  if (!resume) throw new AppError('Resume not found', 404);

  const versions = await ResumeVersion.find({ resumeId: resume._id, userId: req.user!.id })
    .sort({ createdAt: -1 })
    .select('versionNumber label templateId createdAt');
  res.json({ success: true, data: { versions } });
});

export const restoreVersion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const version = await ResumeVersion.findOne({
    _id: req.params.versionId,
    resumeId: req.params.id,
    userId: req.user!.id,
  });
  if (!version) throw new AppError('Version not found', 404);

  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!.id },
    {
      $set: {
        templateId: version.templateId,
        content: version.content,
        design: version.design,
        lastSavedAt: new Date(),
      },
    },
    { new: true }
  );
  res.json({ success: true, data: { resume } });
});
