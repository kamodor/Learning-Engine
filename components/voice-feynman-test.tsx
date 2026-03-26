'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Volume2, Loader2, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";

interface VoiceFeynmanTestProps {
  concept?: string;
}

export function VoiceFeynmanTest({ concept = "the target concept" }: VoiceFeynmanTestProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    gaps: string[];
    rating: 'SOLID' | 'PARTIAL' | 'FRAGMENTED';
    studentResponse: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        processExplanation(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const processExplanation = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const base64Audio = await blobToBase64(blob);
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
      
      // Step 1: Analyze the audio explanation
      const analysisResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  data: base64Audio,
                  mimeType: "audio/webm"
                }
              },
              {
                text: `You are the Feynman Pressure Test Auditor. 
                The user is explaining the concept: "${concept}".
                
                1. Transcribe the explanation.
                2. Identify specific gaps where the explanation assumed knowledge, skipped a mechanism, or used jargon without defining it.
                3. Rate the explanation: SOLID (0 gaps), PARTIAL (1-2 gaps), or FRAGMENTED (3+ gaps).
                4. Write a response as a "confused but intelligent 12-year-old student" who is asking about the gaps.
                
                Format your response as JSON:
                {
                  "transcript": "...",
                  "gaps": ["gap 1", "gap 2"],
                  "rating": "SOLID/PARTIAL/FRAGMENTED",
                  "studentResponse": "..."
                }`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      if (!analysisResponse.text) {
        throw new Error('AI response was empty');
      }

      const result = JSON.parse(analysisResponse.text);
      setTranscript(result.transcript);
      setFeedback({
        gaps: result.gaps,
        rating: result.rating,
        studentResponse: result.studentResponse
      });

      // Step 2: Generate TTS for the student response
      await speakResponse(result.studentResponse);

    } catch (err) {
      console.error('Error processing explanation:', err);
      setError('Failed to process your explanation. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const speakResponse = async (text: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
      const ttsResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say curiously and like a 12 year old: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' } // 'Kore' is a good youthful voice
            }
          }
        }
      });

      const base64Audio = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioSrc = `data:audio/mpeg;base64,${base64Audio}`;
        const audio = new Audio(audioSrc);
        audio.onplay = () => setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
        audio.play();
      }
    } catch (err) {
      console.error('TTS Error:', err);
      // Fallback to browser speech if Gemini TTS fails
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-[#111620] border border-[#1f2937] rounded-xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-md">
            <Volume2 className="text-indigo-400" size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider font-mono">
              Voice Feynman Pressure Test
            </h3>
            <p className="text-[10px] text-indigo-400/70 uppercase font-bold">
              Verbal Explanation Diagnostic
            </p>
          </div>
        </div>
        {feedback && (
          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
            feedback.rating === 'SOLID' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
            feedback.rating === 'PARTIAL' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
            'bg-rose-500/20 text-rose-400 border border-rose-500/30'
          }`}>
            Rating: {feedback.rating}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center p-8 bg-[#0a0d12] border border-[#1f2937] rounded-lg relative overflow-hidden">
          {isRecording && (
            <div className="absolute inset-0 bg-rose-500/5 animate-pulse pointer-events-none" />
          )}
          
          <div className="relative z-10 flex flex-col items-center">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl ${
                isRecording 
                  ? 'bg-rose-600 hover:bg-rose-700 animate-pulse' 
                  : 'bg-indigo-600 hover:bg-indigo-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isRecording ? <Square size={32} className="text-white" /> : <Mic size={32} className="text-white" />}
            </button>
            
            <p className="mt-4 text-sm font-medium text-slate-300">
              {isRecording ? 'Listening to your explanation...' : isProcessing ? 'Analyzing gaps...' : 'Click to start verbalizing'}
            </p>
            
            {concept && (
              <p className="mt-2 text-xs text-slate-500 italic">
                Target: {concept}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="p-3 bg-rose-900/20 border border-rose-500/30 rounded-lg flex items-center gap-3 text-rose-400 text-xs">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center justify-center gap-3 py-4">
            <Loader2 size={20} className="animate-spin text-indigo-400" />
            <span className="text-xs font-mono text-indigo-300 animate-pulse">Processing Neural Gaps...</span>
          </div>
        )}

        {feedback && !isProcessing && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2 text-indigo-300">
                <MessageSquare size={14} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Student Response</span>
                {isPlaying && <Volume2 size={12} className="animate-bounce text-indigo-400" />}
              </div>
              <p className="text-sm text-slate-200 italic leading-relaxed">
                &quot;{feedback.studentResponse}&quot;
              </p>
            </div>

            {feedback.gaps.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                  Identified Knowledge Gaps
                </h4>
                <ul className="space-y-2">
                  {feedback.gaps.map((gap, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-400 bg-slate-900/50 p-2 rounded border border-slate-800">
                      <span className="text-indigo-500 font-bold mt-0.5">•</span>
                      {gap}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-lg">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">
                Your Transcript
              </h4>
              <p className="text-xs text-slate-500 line-clamp-3 hover:line-clamp-none transition-all cursor-pointer">
                {transcript}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <CheckCircle2 size={14} className="text-emerald-500" />
              <span className="text-[10px] text-slate-500 uppercase font-bold">
                Diagnostic Complete. Recommended: {feedback.rating === 'SOLID' ? 'Move to N5 Generative' : 'Return to N3 Inquiry'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
