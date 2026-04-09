import mongoose, { Document, Schema } from 'mongoose';

export interface IBadge extends Document {
  name: string;
  description: string;
  iconUrl: string;
  condition: {
    type: 'xp' | 'level' | 'streak' | 'topic_mastery' | 'game_score' | 'world_complete' | 'voice' | 'roleplay' | 'perfect_wwyd';
    threshold: number;
    topic?: string;
  };
}

const BadgeSchema = new Schema<IBadge>({
  name:        { type: String, required: true, unique: true },
  description: { type: String, required: true },
  iconUrl:     { type: String, default: '' },
  condition: {
    type:      { type: String, required: true },
    threshold: { type: Number, required: true },
    topic:     { type: String },
  },
});

export default mongoose.model<IBadge>('Badge', BadgeSchema);
