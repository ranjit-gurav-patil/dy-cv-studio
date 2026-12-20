import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomTheme extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  design: Record<string, any>;
  isPublic?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const customThemeSchema = new Schema<ICustomTheme>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, default: '' },
    design: { type: Schema.Types.Mixed, required: true },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true, minimize: false }
);

export const CustomTheme = mongoose.model<ICustomTheme>('CustomTheme', customThemeSchema);
