import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export async function POST(request: NextRequest) {
  try {
    const { audio } = await request.json();

    if (!audio) {
      return NextResponse.json(
        { error: "Audio data is required" },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: "audio/webm",
                data: audio
              }
            },
            {
              text: "Transcribe this audio recording. Only output the transcribed text, no additional commentary."
            }
          ]
        }
      ]
    });

    const transcript = response.text;

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcription failed - no text generated" },
        { status: 500 }
      );
    }

    return NextResponse.json({ text: transcript });
    
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Transcription failed" },
      { status: 500 }
    );
  }
}
