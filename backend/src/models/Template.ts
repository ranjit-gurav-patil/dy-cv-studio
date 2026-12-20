import mongoose, { Schema, Document } from 'mongoose';

export interface ITemplate extends Document {
  templateId: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  thumbnail?: string;
  tags: string[];
  industries: string[];
  experienceLevels: string[];
  atsClassification: 'ATS-Optimized' | 'ATS-Friendly' | 'Creative / Visual';
  supportsPhoto: boolean;
  featured: boolean;
  popularity: number;
  usageCount: number;
  isNewTemplate: boolean;
  isActive: boolean;
  supportedPaperSizes: string[];
  defaultDesign: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const templateSchema = new Schema<ITemplate>(
  {
    templateId: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    categoryLabel: { type: String, required: true },
    description: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    tags: { type: [String], default: [] },
    industries: { type: [String], default: [] },
    experienceLevels: { type: [String], default: [] },
    atsClassification: { type: String, enum: ['ATS-Optimized', 'ATS-Friendly', 'Creative / Visual'], default: 'ATS-Friendly' },
    supportsPhoto: { type: Boolean, default: true },
    featured: { type: Boolean, default: false, index: true },
    popularity: { type: Number, default: 50, index: true },
    usageCount: { type: Number, default: 0 },
    isNewTemplate: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    supportedPaperSizes: { type: [String], default: ['A4', 'LETTER'] },
    defaultDesign: { type: Schema.Types.Mixed, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

export const Template = mongoose.model<ITemplate>('Template', templateSchema);
