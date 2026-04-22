import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Server-side only - API key is NOT exposed to client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY // Remove NEXT_PUBLIC_ prefix
});

const MODELS = {
  fast: "gemini-3.1-flash-preview",
  complex: "gemini-3.1-pro-preview",
  tts: "gemini-3.1-flash-tts-preview",
  grounded: "gemini-3.1-flash-preview"
} as const;

type TaskType = keyof typeof MODELS;

interface RequestBody {
  prompt: string;
  type?: TaskType;
  systemInstruction?: string;
  useSearchGrounding?: boolean;
}

// Retry logic with exponential backoff
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();
    const { prompt, type = "fast", systemInstruction, useSearchGrounding } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const model = MODELS[type] || MODELS.fast;

    const result = await withRetry(async () => {
      const config: any = {
        model,
        contents: prompt,
      };

      if (systemInstruction) {
        config.systemInstruction = systemInstruction;
      }

      if (useSearchGrounding) {
        config.tools = [{ googleSearch: {} }];
      }

      const response = await ai.models.generateContent(config);
      return response.text;
    });

    if (!result) {
      return NextResponse.json(
        { error: "AI response was empty" },
        { status: 500 }
      );
    }

    return NextResponse.json({ text: result, model, type });
    
  } catch (error) {
    console.error("Gemini API error:", error);
    
    const message = error instanceof Error ? error.message : "Unknown error";
    const isRateLimit = message.includes("quota") || message.includes("rate");
    
    return NextResponse.json(
      { 
        error: message,
        isRateLimit,
        retryable: isRateLimit
      },
      { status: isRateLimit ? 429 : 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({ 
    status: "ok", 
    models: Object.keys(MODELS),
    timestamp: new Date().toISOString()
  });
}
