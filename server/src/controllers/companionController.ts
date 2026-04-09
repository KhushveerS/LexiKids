import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { moderateInput } from '../services/openai/moderation';
import { streamCompanionReply, ChatMessage } from '../services/openai/companion';
import openai from '../services/openai/client';
import User from '../models/User';

const SAFE_FALLBACK = "Hmm, I can't help with that one! Let's talk about your rights and the law instead. Did you know you have the right to education no matter what? What would you like to learn about today? 😊";
const IMAGE_SAFE_FALLBACK = "I can't look at this one, but I'm here to chat! Ask me anything about your rights instead 😊";

export async function companionChat(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { message, history = [] } = req.body as { message: string; history: ChatMessage[] };

    if (!message?.trim()) {
      res.status(400).json({ message: 'Message is required' });
      return;
    }

    // Get user age for language calibration
    const user = await User.findById(req.userId).select('age');
    const age = user?.age ?? 12;

    // Moderation check
    const flagged = await moderateInput(message);
    if (flagged) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.write(`data: ${JSON.stringify({ chunk: SAFE_FALLBACK })}\n\n`);
      res.write(`data: [DONE]\n\n`);
      res.end();
      return;
    }

    // Stream SSE response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    await streamCompanionReply(message, age, history, (chunk) => {
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    });

    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (err) {
    console.error('Companion error:', err);
    if (!res.headersSent) {
      res.status(500).json({ message: 'AI service error' });
    } else {
      res.write(`data: [DONE]\n\n`);
      res.end();
    }
  }
}

export async function analyzeImageHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = req.body;
    if (!imageBase64) { res.status(400).json({ message: 'imageBase64 required' }); return; }

    const user = await User.findById(req.userId).select('age');
    const age = user?.age ?? 12;
    const isYounger = age <= 12;
    const langNote = isYounger
      ? 'Use very simple words a 9-year-old understands.'
      : 'Use clear language for a teenager.';

    // Moderation on a text description first (image moderation via vision)
    // Stream SSE response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const systemPrompt = `You are Lexi, a friendly AI legal guide for children aged 8-16.
A child aged ${age} has shared an image and wants to know if anything in it raises a legal, safety, or rights concern.
${langNote}
Look for things like: harmful requests, cyberbullying, privacy violations, unsafe situations, or rights being ignored.
Explain what you see in simple, calm, encouraging language under 150 words.
If nothing concerning is visible, say so positively and encouragingly.
Never give actual legal advice — frame things as "in general, the law says..."
Never use scary or adult language. Always be warm and supportive.`;

    const stream = await openai().chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Please look at this image and tell me if you spot any legal, safety, or rights concerns.' },
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}`, detail: 'low' } },
          ],
        },
      ],
      max_tokens: 250,
      temperature: 0.6,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) res.write(`data: ${JSON.stringify({ chunk: delta })}\n\n`);
    }

    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (err) {
    console.error('Image analyze error:', err);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Image analysis failed' });
    } else {
      res.write(`data: ${JSON.stringify({ chunk: IMAGE_SAFE_FALLBACK })}\n\n`);
      res.write(`data: [DONE]\n\n`);
      res.end();
    }
  }
}
