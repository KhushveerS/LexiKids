import mongoose, { Document, Schema } from 'mongoose';

export interface ISwipeCard extends Document {
  situation: string;
  correctSwipe: 'left' | 'right';
  explanation: string;
  ageGroup: '8-12' | '13-16' | 'all';
}

const SwipeCardSchema = new Schema<ISwipeCard>({
  situation:    { type: String, required: true },
  correctSwipe: { type: String, enum: ['left', 'right'], required: true },
  explanation:  { type: String, required: true },
  ageGroup:     { type: String, enum: ['8-12', '13-16', 'all'], default: 'all' },
});

export default mongoose.model<ISwipeCard>('SwipeCard', SwipeCardSchema);
