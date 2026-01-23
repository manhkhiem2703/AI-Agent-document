import "dotenv/config";

export const env = {
  openaiKey: process.env.OPENAI_API_KEY!,
  model: process.env.MODEL || "gpt-4.1-mini"
};
