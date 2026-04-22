import { useState, useCallback } from "react";

type TaskType = "fast" | "complex" | "grounded" | "tts";

interface GeminiState {
  isLoading: boolean;
  error: string | null;
  lastResponse: string | null;
  isRateLimited: boolean;
}

interface UseGeminiReturn extends GeminiState {
  generate: (
    prompt: string, 
    options?: {
      type?: TaskType;
      systemInstruction?: string;
      useSearchGrounding?: boolean;
    }
  ) => Promise<string | null>;
  reset: () => void;
}

export function useGemini(): UseGeminiReturn {
  const [state, setState] = useState<GeminiState>({
    isLoading: false,
    error: null,
    lastResponse: null,
    isRateLimited: false,
  });

  const generate = useCallback(async (
    prompt: string,
    options?: {
      type?: TaskType;
      systemInstruction?: string;
      useSearchGrounding?: boolean;
    }
  ): Promise<string | null> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          type: options?.type || "fast",
          systemInstruction: options?.systemInstruction,
          useSearchGrounding: options?.useSearchGrounding,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Generation failed");
      }

      setState(prev => ({
        ...prev,
        isLoading: false,
        lastResponse: data.text,
        isRateLimited: false,
      }));

      return data.text;
      
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      const isRateLimited = message.includes("quota") || message.includes("429");
      
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: message,
        isRateLimited,
      }));

      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      error: null,
      lastResponse: null,
      isRateLimited: false,
    });
  }, []);

  return {
    ...state,
    generate,
    reset,
  };
}
