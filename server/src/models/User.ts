import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  age: number;
  passwordHash: string;
  avatarConfig: {
    skin: string;
    hair: string;
    outfit: string;
    accessories: string;
    badgeFrame: string;
  };
  xp: number;
  level: number;
  streakCount: number;
  lastActiveDate: Date | null;
  completedModules: string[];
  earnedBadges: mongoose.Types.ObjectId[];
  learningPath: string[];
  weakTopics: string[];
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, trim: true },
    age: { type: Number, required: true, min: 8, max: 16 },
    passwordHash: { type: String, required: true },
    avatarConfig: {
      skin: { type: String, default: 'default' },
      hair: { type: String, default: 'default' },
      outfit: { type: String, default: 'default' },
      accessories: { type: String, default: 'none' },
      badgeFrame: { type: String, default: 'none' },
    },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streakCount: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: null },
    completedModules: [{ type: String }],
    earnedBadges: [{ type: Schema.Types.ObjectId, ref: 'Badge' }],
    learningPath: [{ type: String }],
    weakTopics: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
