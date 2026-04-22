"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, Square, Loader2, AlertCircle, Volume2 } from "lucide-react";
import { useGemini } from "@/hooks/useGemini";

interface VoiceFeynmanTestProps {
  concept: string;
  onResult?: (rating: string, feedback: string) => void;
}

export function VoiceFeynmanTest({ concept, onResult }: VoiceFeynmanTestProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [rating, setRating] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  
  const { generate, isLoading, error } = useGemini();

  // Cleanup on unmount - CRITICAL FIX
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = useCallback(async () => {
    try {
      setPermissionDenied(false);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        } 
      });
      
      streamRef.current = stream;
      chunksRef.current = [];
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        await processRecording(audioBlob);
        
        // Cleanup stream
        stream.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      
    } catch (error) {
      console.error("Microphone access error:", error);
      setPermissionDenied(true);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const processRecording = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // Convert audio to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      await new Promise<void>((resolve) => {
        reader.onloadend = () => resolve();
      });
      
      const base64Audio = (reader.result as string).split(",")[1];
      
      // Send to transcription API
      const transcribeResponse = await fetch("/api/gemini/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: base64Audio }),
      });
      
      const transcribeData = await transcribeResponse.json();
      
      if (!transcribeResponse.ok) {
        throw new Error(transcribeData.error || "Transcription failed");
      }
      
      const transcribedText = transcribeData.text;
      setTranscript(transcribedText);
      
      // Analyze with Feynman prompt
      const analysisPrompt = `You are a curious 12-year-old student. Someone just tried to explain "${concept}" to you.

Their explanation:
"""
${transcribedText}
"""

Analyze their understanding:
1. Rate their explanation as: SOLID (complete understanding), PARTIAL (some gaps), or FRAGMENTED (significant gaps)
2. Identify what they understood well
3. Identify what they missed or got wrong
4. Ask 2-3 follow-up questions a curious 12-year-old would ask

Format your response as:
RATING: [SOLID/PARTIAL/FRAGMENTED]
UNDERSTOOD: [what they got right]
GAPS: [what they missed]
QUESTIONS: [follow-up questions]`;

      const analysis = await generate(analysisPrompt, { type: "complex" });
      
      if (analysis) {
        // Parse rating
        const ratingMatch = analysis.match(/RATING:\s*(SOLID|PARTIAL|FRAGMENTED)/i);
        const extractedRating = ratingMatch ? ratingMatch[1].toUpperCase() : "PARTIAL";
        setRating(extractedRating);
        
        // Generate TTS feedback
        const ttsText = analysis
          .replace(/RATING:\s*(SOLID|PARTIAL|FRAGMENTED)/i, "")
          .replace(/UNDERSTOOD:/i, "You got this right:")
          .replace(/GAPS:/i, "But I'm confused about:")
          .replace(/QUESTIONS:/i, "I have some questions:");
        
        const ttsResponse = await fetch("/api/gemini/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: ttsText.substring(0, 500) }),
        });
        
        const ttsData = await ttsResponse.json();
        
        if (ttsResponse.ok && ttsData.audio) {
          const audioBlob = new Blob(
            [Uint8Array.from(atob(ttsData.audio), c => c.charCodeAt(0))],
            { type: ttsData.mimeType }
          );
          const url = URL.createObjectURL(audioBlob);
          setAudioUrl(url);
        }
        
        setFeedback(analysis);
        
        if (onResult) {
          onResult(extractedRating, analysis);
        }
      }
      
    } catch (error) {
      console.error("Processing error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const playFeedback = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  return (
    <div className="space-y-4">
      {/* Recording Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing || isLoading}
          aria-label={isRecording ? "Stop recording" : "Start recording"}
          aria-pressed={isRecording}
          className={`
            flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all
            ${isRecording 
              ? "bg-red-600 hover:bg-red-500 text-white" 
              : "bg-blue-600 hover:bg-blue-500 text-white"
            }
            ${(isProcessing || isLoading) ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          {isProcessing || isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Processing...
            </>
          ) : isRecording ? (
            <>
              <Square className="w-5 h-5" aria-hidden="true" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" aria-hidden="true" />
              Explain "{concept}"
            </>
          )}
        </button>
        
        {audioUrl && (
          <button
            onClick={playFeedback}
            aria-label="Play feedback audio"
            className="flex items-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold transition-all"
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            Play Feedback
          </button>
        )}
      </div>

      {/* Permission Error */}
      {permissionDenied && (
        <div className="flex items-center gap-2 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <p>
            Microphone access denied. Please enable microphone permissions in your browser settings.
          </p>
        </div>
      )}

      {/* API Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-orange-900/50 border border-orange-700 rounded-lg text-orange-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {/* Transcript */}
      {transcript && (
        <div className="p-4 bg-slate-800 rounded-lg">
          <h4 className="text-sm font-bold text-slate-400 mb-2">Your Explanation:</h4>
          <p className="text-slate-200">{transcript}</p>
        </div>
      )}

      {/* Rating Badge */}
      {rating && (
        <div className={`
          inline-flex items-center px-4 py-2 rounded-full font-bold text-sm
          ${rating === "SOLID" ? "bg-green-600 text-white" : ""}
          ${rating === "PARTIAL" ? "bg-yellow-600 text-white" : ""}
          ${rating === "FRAGMENTED" ? "bg-red-600 text-white" : ""}
        `}>
          Understanding: {rating}
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
          <h4 className="text-sm font-bold text-slate-400 mb-2">Feedback:</h4>
          <div className="text-slate-200 whitespace-pre-wrap">{feedback}</div>
        </div>
      )}
    </div>
  );
}
