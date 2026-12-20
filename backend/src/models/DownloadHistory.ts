import mongoose, { Schema, Document } from 'mongoose';

export interface IDownloadHistory extends Document {
  userId: mongoose.Types.ObjectId;
  resumeId: mongoose.Types.ObjectId;
  resumeTitle: string;
  templateId: string;
  format: 'pdf' | 'docx' | 'json';
  paperSize?: string;
  fileSizeBytes?: number;
  createdAt: Date;
}

const downloadHistorySchema = new Schema<IDownloadHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    resumeId: { type: Schema.Types.ObjectId, ref: 'Resume', required: true },
    resumeTitle: { type: String, required: true },
    templateId: { type: String, required: true },
    format: { type: String, enum: ['pdf', 'docx', 'json'], required: true },
    paperSize: { type: String, default: 'A4' },
    fileSizeBytes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

downloadHistorySchema.index({ userId: 1, createdAt: -1 });

export const DownloadHistory = mongoose.model<IDownloadHistory>('DownloadHistory', downloadHistorySchema);
