import mongoose, { Schema, Document } from 'mongoose';

export interface IAdminSetting extends Document {
  key: string;
  value: Record<string, any>;
  updatedBy?: mongoose.Types.ObjectId;
  updatedAt: Date;
}

const adminSettingSchema = new Schema<IAdminSetting>(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: Schema.Types.Mixed, default: () => ({}) },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, minimize: false }
);

export const AdminSetting = mongoose.model<IAdminSetting>('AdminSetting', adminSettingSchema);
