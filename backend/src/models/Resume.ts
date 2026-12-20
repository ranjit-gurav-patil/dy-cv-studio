import mongoose, { Schema, Document } from 'mongoose';

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  slug?: string;
  targetRole?: string;
  targetCompany?: string;
  templateId: string;
  content: Record<string, any>;
  design: Record<string, any>;
  versionNumber: number;
  lastSavedAt: Date;
  downloadCount: number;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, trim: true },
    targetRole: { type: String, trim: true, default: '' },
    targetCompany: { type: String, trim: true, default: '' },
    templateId: { type: String, required: true, default: 'classic-01', index: true },
    content: { type: Schema.Types.Mixed, required: true, default: () => ({}) },
    design: { type: Schema.Types.Mixed, required: true, default: () => ({}) },
    versionNumber: { type: Number, default: 1 },
    lastSavedAt: { type: Date, default: Date.now },
    downloadCount: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true, minimize: false }
);

resumeSchema.index({ userId: 1, updatedAt: -1 });

export const Resume = mongoose.model<IResume>('Resume', resumeSchema);
