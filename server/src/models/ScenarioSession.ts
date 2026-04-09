import mongoose, { Document, Schema } from 'mongoose';

export interface IScenarioSession extends Document {
  userId: mongoose.Types.ObjectId;
  worldId: string;
  scenarioText: string;
  decisionsLog: {
    option: string;
    wasCorrect: boolean;
    consequence: string;
  }[];
  outcome: 'pass' | 'fail' | 'incomplete';
  xpEarned: number;
  emotionFlags: string[];
  createdAt: Date;
}

const ScenarioSessionSchema = new Schema<IScenarioSession>(
  {
    userId:       { type: Schema.Types.ObjectId, ref: 'User', required: true },
    worldId:      { type: String, required: true },
    scenarioText: { type: String, required: true },
    decisionsLog: [{
      option:      { type: String },
      wasCorrect:  { type: Boolean },
      consequence: { type: String },
    }],
    outcome:      { type: String, enum: ['pass', 'fail', 'incomplete'], default: 'incomplete' },
    xpEarned:     { type: Number, default: 0 },
    emotionFlags: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model<IScenarioSession>('ScenarioSession', ScenarioSessionSchema);
