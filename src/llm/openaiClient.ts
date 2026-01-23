import OpenAI from "openai";
import { env } from "../config/env";

export const openai = new OpenAI({
  apiKey: env.openaiKey
});

export async function askLLM(prompt: string) {
  const res = await openai.chat.completions.create({
    model: env.model,
    messages: [{ role: "user", content: prompt }]
  });

  return res.choices[0].message.content!;
}
