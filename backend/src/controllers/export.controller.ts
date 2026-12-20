import type { Response } from 'express';
import { Resume } from '../models/Resume';
import { DownloadHistory } from '../models/DownloadHistory';
import { renderHtmlToPdfBuffer } from '../services/pdf.service';
import { generateDocxBuffer } from '../services/docx.service';
import { asyncHandler, AppError } from '../utils/errors';
import { slugify } from '../utils/crypto';
import type { AuthRequest } from '../middleware/auth';

export const exportPdf = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { resumeId, html, css, fontLinks, paperSize = 'A4', orientation = 'portrait', pageRanges, title } = req.body;
  if (!html || typeof html !== 'string') {
    throw new AppError('Rendered HTML content is required for PDF export.', 400);
  }

  let resumeDoc: any = null;
  if (resumeId) {
    resumeDoc = await Resume.findOne({ _id: resumeId, userId: req.user!.id, deletedAt: null });
    if (!resumeDoc) throw new AppError('Resume not found', 404);
  }

  const safeTitle = title || resumeDoc?.title || 'Dysonway-CV';
  const pdfBuffer = await renderHtmlToPdfBuffer({
    html,
    css,
    fontLinks,
    paperSize: paperSize === 'LETTER' ? 'LETTER' : 'A4',
    orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
    title: safeTitle,
    pageRanges,
  });

  if (resumeDoc) {
    await Resume.updateOne({ _id: resumeDoc._id }, { $inc: { downloadCount: 1 } });
    await DownloadHistory.create({
      userId: req.user!.id,
      resumeId: resumeDoc._id,
      resumeTitle: resumeDoc.title,
      templateId: resumeDoc.templateId,
      format: 'pdf',
      paperSize,
      fileSizeBytes: pdfBuffer.length,
    });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${slugify(safeTitle) || 'resume'}.pdf"`);
  res.setHeader('Content-Length', pdfBuffer.length);
  res.send(pdfBuffer);
});

export const exportDocx = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { resumeId, resumeData } = req.body;
  let target: any = resumeData;

  if (resumeId) {
    const resume = await Resume.findOne({ _id: resumeId, userId: req.user!.id, deletedAt: null }).lean();
    if (!resume) throw new AppError('Resume not found', 404);
    target = resume;
  }
  if (!target) throw new AppError('Resume identifier or data is required', 400);

  const docxBuffer = await generateDocxBuffer(target);
  const filename = slugify(target.title || 'resume') || 'resume';

  if (target._id) {
    await Resume.updateOne({ _id: target._id }, { $inc: { downloadCount: 1 } });
    await DownloadHistory.create({
      userId: req.user!.id,
      resumeId: target._id,
      resumeTitle: target.title || 'Resume',
      templateId: target.templateId || 'custom',
      format: 'docx',
      fileSizeBytes: docxBuffer.length,
    });
  }

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}.docx"`);
  res.setHeader('Content-Length', docxBuffer.length);
  res.send(docxBuffer);
});

export const exportHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const history = await DownloadHistory.find({ userId: req.user!.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ success: true, data: { history } });
});
