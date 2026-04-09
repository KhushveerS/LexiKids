import mongoose, { Document, Schema } from 'mongoose';

export interface IWorld extends Document {
  slug: string;
  name: string;
  theme: string;
  description: string;
  emoji: string;
  unlockedAtLevel: number;
  topics: string[];
  modules: string[];
}

const WorldSchema = new Schema<IWorld>({
  slug:            { type: String, required: true, unique: true },
  name:            { type: String, required: true },
  theme:           { type: String, required: true },
  description:     { type: String, required: true },
  emoji:           { type: String, default: '🌍' },
  unlockedAtLevel: { type: Number, default: 1 },
  topics:          [{ type: String }],
  modules:         [{ type: String }],
});

export default mongoose.model<IWorld>('World', WorldSchema);
