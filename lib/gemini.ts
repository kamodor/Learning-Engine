import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });

export async function generateFastTask(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-preview",
    contents: prompt
  });
  return response.text;
}

export async function generateComplexTask(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt
  });
  return response.text;
}

export async function generateGroundedTask(prompt: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  return response.text;
}
