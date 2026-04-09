import mongoose, { Document, Schema } from 'mongoose';

export interface IChallenge {
  type: 'quiz' | 'scenario' | 'swipe' | 'story';
  topic?: string;
  worldId?: string;
  description: string;
  completed: boolean;
  xpReward: number;
}

export interface IDailyChallenge extends Document {
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD
  challenges: IChallenge[];
  bonusEarned: boolean;
}

const ChallengeSchema = new Schema<IChallenge>({
  type:        { type: String, enum: ['quiz', 'scenario', 'swipe', 'story'], required: true },
  topic:       { type: String },
  worldId:     { type: String },
  description: { type: String, required: true },
  completed:   { type: Boolean, default: false },
  xpReward:    { type: Number, default: 30 },
}, { _id: false });

const DailyChallengeSchema = new Schema<IDailyChallenge>({
  userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date:        { type: String, required: true },
  challenges:  [ChallengeSchema],
  bonusEarned: { type: Boolean, default: false },
});

DailyChallengeSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model<IDailyChallenge>('DailyChallenge', DailyChallengeSchema);
