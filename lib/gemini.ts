import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const getAiClient = () => {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('NEXT_PUBLIC_GEMINI_API_KEY is not set in the environment variables.');
  }
  return new GoogleGenAI({ apiKey });
};

export const generateComplexTask = async (prompt: string, systemInstruction?: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
    },
  });
  return response.text;
};

export const generateFastTask = async (prompt: string, systemInstruction?: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction,
    },
  });
  return response.text;
};

export const generateGroundedTask = async (prompt: string, systemInstruction?: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }],
    },
  });
  return {
    text: response.text,
    groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
  };
};

export const transcribeAudio = async (base64Audio: string, mimeType: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { text: 'Transcribe this audio exactly as spoken. Do not add any extra commentary or formatting.' },
        { inlineData: { data: base64Audio, mimeType } }
      ]
    }
  });
  return response.text;
};
