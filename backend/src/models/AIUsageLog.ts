import mongoose, { Schema, Document } from 'mongoose';

export interface IAIUsageLog extends Document {
  userId: mongoose.Types.ObjectId;
  action: 'improve-summary' | 'improve-experience' | 'suggest-skills' | 'analyze-resume' | 'job-match';
  provider: 'openai' | 'gemini' | 'local-engine';
  tokensEstimated?: number;
  success: boolean;
  createdAt: Date;
}

const aiUsageLogSchema = new Schema<IAIUsageLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: {
      type: String,
      enum: ['improve-summary', 'improve-experience', 'suggest-skills', 'analyze-resume', 'job-match'],
      required: true,
    },
    provider: { type: String, enum: ['openai', 'gemini', 'local-engine'], default: 'local-engine' },
    tokensEstimated: { type: Number, default: 0 },
    success: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const AIUsageLog = mongoose.model<IAIUsageLog>('AIUsageLog', aiUsageLogSchema);
