import mongoose, { Document, Schema } from 'mongoose';

export interface IUserTopicStat extends Document {
  userId: mongoose.Types.ObjectId;
  topic: string;
  totalAttempts: number;
  correctAttempts: number;
  lastAttemptAt: Date;
  currentDifficulty: 'easy' | 'medium' | 'hard';
  isWeak: boolean;
}

const UserTopicStatSchema = new Schema<IUserTopicStat>({
  userId:            { type: Schema.Types.ObjectId, ref: 'User', required: true },
  topic:             { type: String, required: true },
  totalAttempts:     { type: Number, default: 0 },
  correctAttempts:   { type: Number, default: 0 },
  lastAttemptAt:     { type: Date, default: Date.now },
  currentDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  isWeak:            { type: Boolean, default: false },
});

UserTopicStatSchema.index({ userId: 1, topic: 1 }, { unique: true });

export default mongoose.model<IUserTopicStat>('UserTopicStat', UserTopicStatSchema);
