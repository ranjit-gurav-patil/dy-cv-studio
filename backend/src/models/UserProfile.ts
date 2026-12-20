import mongoose, { Schema, Document } from 'mongoose';

export interface IUserProfile extends Document {
  userId: mongoose.Types.ObjectId;
  personalInfo: Record<string, any>;
  summary: Record<string, any>;
  summaryVersions: any[];
  experiences: any[];
  education: any[];
  skills: any[];
  projects: any[];
  certifications: any[];
  achievements: any[];
  languages: any[];
  additionalSections: Record<string, any[]>;
  customSections: any[];
  sectionMeta: Record<string, any>;
  completionPercentage: number;
  importedPendingReview?: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;
}

const userProfileSchema = new Schema<IUserProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    personalInfo: { type: Schema.Types.Mixed, default: () => ({ otherSocials: [], hiddenFields: [] }) },
    summary: { type: Schema.Types.Mixed, default: () => ({ id: 'default', label: 'Primary Summary', keyStrengths: [], isDefault: true }) },
    summaryVersions: { type: Schema.Types.Mixed, default: () => [] },
    experiences: { type: Schema.Types.Mixed, default: () => [] },
    education: { type: Schema.Types.Mixed, default: () => [] },
    skills: { type: Schema.Types.Mixed, default: () => [] },
    projects: { type: Schema.Types.Mixed, default: () => [] },
    certifications: { type: Schema.Types.Mixed, default: () => [] },
    achievements: { type: Schema.Types.Mixed, default: () => [] },
    languages: { type: Schema.Types.Mixed, default: () => [] },
    additionalSections: { type: Schema.Types.Mixed, default: () => ({}) },
    customSections: { type: Schema.Types.Mixed, default: () => [] },
    sectionMeta: { type: Schema.Types.Mixed, default: () => ({}) },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    importedPendingReview: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true, minimize: false }
);

export const UserProfile = mongoose.model<IUserProfile>('UserProfile', userProfileSchema);
