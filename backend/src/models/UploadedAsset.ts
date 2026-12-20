import mongoose, { Schema, Document } from 'mongoose';

export interface IUploadedAsset extends Document {
  userId: mongoose.Types.ObjectId;
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  purpose: 'profile-photo' | 'company-logo' | 'institution-logo' | 'certificate' | 'background' | 'screenshot' | 'other';
  storageDriver: 'local' | 's3';
  createdAt: Date;
}

const uploadedAssetSchema = new Schema<IUploadedAsset>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    url: { type: String, required: true },
    purpose: {
      type: String,
      enum: ['profile-photo', 'company-logo', 'institution-logo', 'certificate', 'background', 'screenshot', 'other'],
      default: 'other',
    },
    storageDriver: { type: String, enum: ['local', 's3'], default: 'local' },
  },
  { timestamps: true }
);

export const UploadedAsset = mongoose.model<IUploadedAsset>('UploadedAsset', uploadedAssetSchema);
