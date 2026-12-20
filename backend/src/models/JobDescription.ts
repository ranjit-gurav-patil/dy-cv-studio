import mongoose, { Schema, Document } from 'mongoose';

export interface IJobDescription extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  company?: string;
  description: string;
  extractedKeywords: string[];
  matchScore?: number;
  matchedSkills?: string[];
  missingSkills?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const jobDescriptionSchema = new Schema<IJobDescription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, trim: true, default: '' },
    description: { type: String, required: true },
    extractedKeywords: { type: [String], default: [] },
    matchScore: { type: Number },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const JobDescription = mongoose.model<IJobDescription>('JobDescription', jobDescriptionSchema);
