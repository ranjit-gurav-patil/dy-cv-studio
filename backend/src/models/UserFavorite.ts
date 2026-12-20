import mongoose, { Schema, Document } from 'mongoose';

export interface IUserFavorite extends Document {
  userId: mongoose.Types.ObjectId;
  templateId: string;
  createdAt: Date;
}

const userFavoriteSchema = new Schema<IUserFavorite>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    templateId: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

userFavoriteSchema.index({ userId: 1, templateId: 1 }, { unique: true });

export const UserFavorite = mongoose.model<IUserFavorite>('UserFavorite', userFavoriteSchema);
