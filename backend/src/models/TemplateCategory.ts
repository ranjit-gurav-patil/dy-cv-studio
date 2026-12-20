import mongoose, { Schema, Document } from 'mongoose';

export interface ITemplateCategory extends Document {
  slug: string;
  label: string;
  description: string;
  accent: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const templateCategorySchema = new Schema<ITemplateCategory>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    accent: { type: String, default: '#6558F5' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const TemplateCategory = mongoose.model<ITemplateCategory>('TemplateCategory', templateCategorySchema);
