import mongoose, { Schema, Document } from 'mongoose';

export interface ISessionEntry {
  tokenHash: string;
  userAgent?: string;
  ip?: string;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
}

export interface ILoginHistoryEntry {
  ip?: string;
  userAgent?: string;
  provider: 'local' | 'google' | 'linkedin';
  success: boolean;
  at: Date;
}

export interface IUser extends Document {
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  passwordHash?: string;
  mobile?: string;
  country?: string;
  avatar?: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  emailVerified: boolean;
  emailVerifyTokenHash?: string;
  emailVerifyExpires?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpires?: Date;
  acceptedTermsAt?: Date;
  authProviders: ('local' | 'google' | 'linkedin')[];
  googleId?: string;
  linkedinId?: string;
  sessions: ISessionEntry[];
  loginHistory: ILoginHistoryEntry[];
  lastLoginAt?: Date;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISessionEntry>(
  {
    tokenHash: { type: String, required: true },
    userAgent: String,
    ip: String,
    createdAt: { type: Date, default: Date.now },
    lastUsedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const loginHistorySchema = new Schema<ILoginHistoryEntry>(
  {
    ip: String,
    userAgent: String,
    provider: { type: String, enum: ['local', 'google', 'linkedin'], default: 'local' },
    success: { type: Boolean, default: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    middleName: { type: String, trim: true, maxlength: 80, default: '' },
    lastName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, select: false },
    mobile: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
    emailVerified: { type: Boolean, default: false },
    emailVerifyTokenHash: { type: String, select: false },
    emailVerifyExpires: { type: Date, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    acceptedTermsAt: { type: Date },
    authProviders: { type: [String], enum: ['local', 'google', 'linkedin'], default: ['local'] },
    googleId: { type: String, sparse: true, unique: true },
    linkedinId: { type: String, sparse: true, unique: true },
    sessions: { type: [sessionSchema], default: [], select: false },
    loginHistory: { type: [loginHistorySchema], default: [] },
    lastLoginAt: { type: Date },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

export const User = mongoose.model<IUser>('User', userSchema);
