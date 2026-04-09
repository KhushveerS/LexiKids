import mongoose, { Document, Schema } from 'mongoose';

export interface IStory extends Document {
  userId: mongoose.Types.ObjectId;
  prompt: string;
  characterName: string;
  setting: 'school' | 'internet' | 'home' | 'court';
  problem: string;
  generatedStory: string;
  legalConceptsCovered: string[];
  endQuizQuestion: {
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  savedAt: Date;
}

const StorySchema = new Schema<IStory>(
  {
    userId:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
    prompt:        { type: String, required: true },
    characterName: { type: String, required: true },
    setting:       { type: String, enum: ['school', 'internet', 'home', 'court'], required: true },
    problem:       { type: String, required: true },
    generatedStory:       { type: String, required: true },
    legalConceptsCovered: [{ type: String }],
    endQuizQuestion: {
      text:         { type: String },
      options:      [{ type: String }],
      correctIndex: { type: Number },
      explanation:  { type: String },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IStory>('Story', StorySchema);
