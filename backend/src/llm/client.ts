import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL ?? 'https://api.groq.com/openai/v1',
});

export const MODEL = process.env.OPENAI_MODEL ?? 'llama-3.3-70b-versatile';

export default openai;
