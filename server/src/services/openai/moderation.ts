import openai from './client';

export async function moderateInput(text: string): Promise<boolean> {
  try {
    const result = await openai().moderations.create({ input: text });
    return result.results[0]?.flagged ?? false;
  } catch {
    // If moderation fails, allow through (don't block the user)
    return false;
  }
}
