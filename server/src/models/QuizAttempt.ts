import mongoose, { Document, Schema } from 'mongoose';

export interface IQuizAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: {
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    legalConcept: string;
  }[];
  answers: {
    questionIndex: number;
    selectedIndex: number;
    isCorrect: boolean;
    timeTakenMs: number;
  }[];
  score: number;
  xpEarned: number;
  createdAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
    topic:      { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    questions: [{
      text:         { type: String, required: true },
      options:      [{ type: String }],
      correctIndex: { type: Number, required: true },
      explanation:  { type: String, required: true },
      legalConcept: { type: String, required: true },
    }],
    answers: [{
      questionIndex: { type: Number },
      selectedIndex: { type: Number },
      isCorrect:     { type: Boolean },
      timeTakenMs:   { type: Number, default: 0 },
    }],
    score:    { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
