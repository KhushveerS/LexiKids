import mongoose, { Document, Schema } from 'mongoose';

export interface ILiveKitRoom extends Document {
  roomName: string;
  userId: mongoose.Types.ObjectId;
  type: 'voiceQA' | 'roleplay';
  transcript: { role: 'user' | 'assistant'; content: string; timestamp: Date }[];
  summary: string;
  createdAt: Date;
}

const LiveKitRoomSchema = new Schema<ILiveKitRoom>(
  {
    roomName:  { type: String, required: true },
    userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type:      { type: String, enum: ['voiceQA', 'roleplay'], required: true },
    transcript: [{
      role:      { type: String, enum: ['user', 'assistant'] },
      content:   { type: String },
      timestamp: { type: Date, default: Date.now },
    }],
    summary: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<ILiveKitRoom>('LiveKitRoom', LiveKitRoomSchema);
