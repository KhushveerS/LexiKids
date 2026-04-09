import mongoose, { Document, Schema } from 'mongoose';

export interface IMicroCard extends Document {
  topic: string;
  ageGroup: '8-12' | '13-16' | 'all';
  fact: string;
  example: string;
  tip: string;
  legalAct: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const MicroCardSchema = new Schema<IMicroCard>({
  topic:      { type: String, required: true },
  ageGroup:   { type: String, enum: ['8-12', '13-16', 'all'], default: 'all' },
  fact:       { type: String, required: true },
  example:    { type: String, required: true },
  tip:        { type: String, required: true },
  legalAct:   { type: String, default: '' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
});

export default mongoose.model<IMicroCard>('MicroCard', MicroCardSchema);
