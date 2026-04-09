import OpenAI from 'openai';

let _client: OpenAI | null = null;

export default function openai(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return _client;
}

