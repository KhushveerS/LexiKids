import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AccessToken } from 'livekit-server-sdk';
import openai from '../services/openai/client';
import { moderateInput } from '../services/openai/moderation';
import { buildSystemPrompt } from '../services/openai/voiceCompanion';
import LiveKitRoom from '../models/LiveKitRoom';
import User from '../models/User';

/* ── Token ── */
export async function getVoiceTokenHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const apiKey    = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret || apiKey === 'your_livekit_api_key') {
      res.status(503).json({ message: 'LiveKit not configured' });
      return;
    }

    const roomName = `voice-${req.userId}-${Date.now()}`;
    const at = new AccessToken(apiKey, apiSecret, { identity: req.userId! });
    at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });

    const token = await at.toJwt();
    res.json({ token, roomName, url: process.env.LIVEKIT_URL });
  } catch (err) {
    console.error('Voice token error:', err);
    res.status(500).json({ message: 'Failed to generate token' });
  }
}

/* ── Transcribe (Whisper) ── */
export async function transcribeHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const file = (req as unknown as { file?: Express.Multer.File }).file;
    if (!file) { res.status(400).json({ message: 'No audio file provided' }); return; }

    const transcription = await openai().audio.transcriptions.create({
      model: 'whisper-1',
      file: new File([new Uint8Array(file.buffer)], 'audio.webm', { type: file.mimetype }),
    });

    res.json({ text: transcription.text });
  } catch (err) {
    console.error('Transcribe error:', err);
    res.status(500).json({ message: 'Transcription failed' });
  }
}

/* ── Respond (GPT-4o, same system prompt as Lexi) ── */
export async function voiceRespondHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { text, history = [] } = req.body;
    if (!text) { res.status(400).json({ message: 'text required' }); return; }

    const flagged = await moderateInput(text);
    if (flagged) {
      res.json({ reply: "I can't help with that. Let's talk about your rights instead! 😊" });
      return;
    }

    const user = await User.findById(req.userId).select('age');
    const age = user?.age ?? 12;
    const systemPrompt = buildSystemPrompt(age);

    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-8).map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user', content: text },
    ];

    const completion = await openai().chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 200,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content ?? "I didn't catch that. Could you try again?";
    res.json({ reply });
  } catch (err) {
    console.error('Voice respond error:', err);
    res.status(500).json({ message: 'AI response failed' });
  }
}

/* ── Speak (TTS) ── */
export async function voiceSpeakHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { text } = req.body;
    if (!text) { res.status(400).json({ message: 'text required' }); return; }

    const mp3 = await openai().audio.speech.create({
      model: 'tts-1',
      voice: 'nova',
      input: text.slice(0, 500), // cap length
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    res.set('Content-Type', 'audio/mpeg');
    res.send(buffer);
  } catch (err) {
    console.error('TTS error:', err);
    res.status(500).json({ message: 'TTS failed' });
  }
}

/* ── Save session ── */
export async function saveVoiceSessionHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { roomName, transcript } = req.body;
    await LiveKitRoom.create({
      roomName: roomName ?? `voice-${req.userId}`,
      userId: req.userId,
      type: 'voiceQA',
      transcript: transcript ?? [],
    });
    res.json({ message: 'Session saved' });
  } catch (err) {
    console.error('Save session error:', err);
    res.status(500).json({ message: 'Failed to save session' });
  }
}
