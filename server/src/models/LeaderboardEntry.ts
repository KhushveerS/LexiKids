import mongoose, { Document, Schema } from 'mongoose';

export interface ILeaderboardEntry extends Document {
  userId: mongoose.Types.ObjectId;
  username: string;
  avatarThumb: string;
  xp: number;
  level: number;
  weeklyXp: number;
  rank: number;
  updatedAt: Date;
}

const LeaderboardEntrySchema = new Schema<ILeaderboardEntry>(
  {
    userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    username:    { type: String, required: true },
    avatarThumb: { type: String, default: '' },
    xp:          { type: Number, default: 0 },
    level:       { type: Number, default: 1 },
    weeklyXp:    { type: Number, default: 0 },
    rank:        { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<ILeaderboardEntry>('LeaderboardEntry', LeaderboardEntrySchema);
