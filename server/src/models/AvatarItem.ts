import mongoose, { Document, Schema } from 'mongoose';

export interface IAvatarItem extends Document {
  itemId: string;
  category: 'skin' | 'hair' | 'outfit' | 'accessory' | 'frame';
  name: string;
  emoji: string;
  unlockCondition: {
    type: 'level' | 'badge' | 'worldComplete' | 'default';
    threshold?: number;
    badgeName?: string;
    worldSlug?: string;
  };
}

const AvatarItemSchema = new Schema<IAvatarItem>({
  itemId:   { type: String, required: true, unique: true },
  category: { type: String, enum: ['skin', 'hair', 'outfit', 'accessory', 'frame'], required: true },
  name:     { type: String, required: true },
  emoji:    { type: String, default: '⭐' },
  unlockCondition: {
    type:      { type: String, enum: ['level', 'badge', 'worldComplete', 'default'], required: true },
    threshold: { type: Number },
    badgeName: { type: String },
    worldSlug: { type: String },
  },
});

export default mongoose.model<IAvatarItem>('AvatarItem', AvatarItemSchema);
