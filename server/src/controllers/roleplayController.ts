import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import RoleplayTemplate from '../models/RoleplayTemplate';
import LiveKitRoom from '../models/LiveKitRoom';
import openai from '../services/openai/client';
import { awardXP } from '../services/gamification/xp';
import User from '../models/User';

/* ── List templates ── */
export async function getTemplatesHandler(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const templates = await RoleplayTemplate.find();
    res.json(templates);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

/* ── Start session ── */
export async function startRoleplayHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { templateId } = req.body;
    const template = await RoleplayTemplate.findOne({ templateId });
    if (!template) { res.status(404).json({ message: 'Template not found' }); return; }

    const roomName = `roleplay-${req.userId}-${Date.now()}`;
    const room = await LiveKitRoom.create({
      roomName,
      userId: req.userId,
      type: 'roleplay',
      transcript: [{
        role: 'assistant',
        content: template.openingLine,
        timestamp: new Date(),
      }],
    });

    res.json({
      sessionId: room._id,
      roomName,
      template,
      openingLine: template.openingLine,
    });
  } catch (err) {
    console.error('Roleplay start error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

/* ── Process a turn ── */
export async function roleplayTurnHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { sessionId, userLine, transcript } = req.body;

    const room = await LiveKitRoom.findById(sessionId);
    if (!room) { res.status(404).json({ message: 'Session not found' }); return; }

    // Get template info from first assistant message context
    const templateId = room.roomName.split('-')[1] ? undefined : undefined;
    void templateId; // not needed — we use transcript

    const user = await User.findById(req.userId).select('age');
    const ageGroup = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';
    const langNote = ageGroup === '8-12'
      ? 'Use very simple language a 9-year-old understands.'
      : 'Use clear language for a teenager.';

    // Build system prompt from transcript context
    const systemPrompt = `You are playing a character in a roleplay scenario for a child aged ${ageGroup}.
${langNote}
IMPORTANT: Always respond in English only, regardless of what language the child uses.
Stay fully in character throughout the conversation.
Be supportive and realistic — gently guide the child toward the correct legal/safe response if they say something wrong.
Keep responses under 80 words since this is a voice conversation.
Never break character. Never give actual legal advice — frame things as "usually..." or "in general...".
Do not use scary or adult language.`;

    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: systemPrompt },
      ...transcript.slice(-10).map((t: { role: string; content: string }) => ({
        role: t.role as 'user' | 'assistant',
        content: t.content,
      })),
      { role: 'user', content: userLine },
    ];

    const completion = await openai().chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 150,
      temperature: 0.75,
    });

    const aiLine = completion.choices[0]?.message?.content ?? "I see. Can you tell me more?";

    // Append to transcript
    room.transcript.push({ role: 'user', content: userLine, timestamp: new Date() });
    room.transcript.push({ role: 'assistant', content: aiLine, timestamp: new Date() });
    await room.save();

    res.json({ aiLine, sessionId });
  } catch (err) {
    console.error('Roleplay turn error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

/* ── End session + generate summary ── */
export async function endRoleplayHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { sessionId } = req.body;

    const room = await LiveKitRoom.findById(sessionId);
    if (!room) { res.status(404).json({ message: 'Session not found' }); return; }

    const transcriptText = room.transcript
      .map((t) => `${t.role === 'user' ? 'Child' : 'Character'}: ${t.content}`)
      .join('\n');

    const summaryPrompt = `Here is a roleplay conversation between a child and an AI character:

${transcriptText}

Write a short, encouraging performance summary (2-3 sentences) for the child.
IMPORTANT: Write in English only.
Focus on what they did well. If they made mistakes, frame them as learning moments.
Be warm, positive, and age-appropriate. Do not use scary language.`;

    const summaryRes = await openai().chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: summaryPrompt }],
      max_tokens: 120,
      temperature: 0.7,
    });

    const summary = summaryRes.choices[0]?.message?.content ?? 'Great job completing the roleplay! You showed real courage.';

    room.summary = summary;
    await room.save();

    // Award XP for completing a full session
    const xpResult = await awardXP(req.userId!, 50);

    res.json({ summary, xpEarned: 50, ...xpResult });
  } catch (err) {
    console.error('Roleplay end error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}
