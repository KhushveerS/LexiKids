import mongoose, { Document, Schema } from 'mongoose';

export interface IMythBusterResult extends Document {
  userId: mongoose.Types.ObjectId;
  worldId: string;
  score: number;
  xpEarned: number;
  createdAt: Date;
}

const MythBusterResultSchema = new Schema<IMythBusterResult>(
  {
    userId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
    worldId:  { type: String, required: true },
    score:    { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IMythBusterResult>('MythBusterResult', MythBusterResultSchema);
