import mongoose, { Document, Schema } from 'mongoose';

export interface IRoleplayTemplate extends Document {
  templateId: string;
  name: string;
  kidRole: string;
  aiCharacter: string;
  aiCharacterEmoji: string;
  openingLine: string;
  scenarioGoal: string;
  topic: string;
  color: string;
  glow: string;
}

const RoleplayTemplateSchema = new Schema<IRoleplayTemplate>({
  templateId:       { type: String, required: true, unique: true },
  name:             { type: String, required: true },
  kidRole:          { type: String, required: true },
  aiCharacter:      { type: String, required: true },
  aiCharacterEmoji: { type: String, default: '🤖' },
  openingLine:      { type: String, required: true },
  scenarioGoal:     { type: String, required: true },
  topic:            { type: String, required: true },
  color:            { type: String, default: '#c4b5fd' },
  glow:             { type: String, default: 'rgba(124,58,237,0.25)' },
});

export default mongoose.model<IRoleplayTemplate>('RoleplayTemplate', RoleplayTemplateSchema);
