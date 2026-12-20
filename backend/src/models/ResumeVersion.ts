import mongoose, { Schema, Document } from 'mongoose';

export interface IResumeVersion extends Document {
  resumeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  versionNumber: number;
  label: string;
  templateId: string;
  content: Record<string, any>;
  design: Record<string, any>;
  createdAt: Date;
}

const resumeVersionSchema = new Schema<IResumeVersion>(
  {
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    versionNumber: { type: Number, required: true },
    label: { type: String, default: 'Snapshot' },
    templateId: { type: String, required: true },
    content: { type: Schema.Types.Mixed, required: true },
    design: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, minimize: false }
);

resumeVersionSchema.index({ resumeId: 1, versionNumber: -1 });

export const ResumeVersion = mongoose.model<IResumeVersion>('ResumeVersion', resumeVersionSchema);
