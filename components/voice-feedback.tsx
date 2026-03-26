'use client';

import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2, Send } from 'lucide-react';
import { transcribeAudio, generateComplexTask } from '@/lib/gemini';

interface VoiceFeedbackProps {
  currentOutput: string;
  currentInput: string;
  currentState: string;
  setOutput: (val: string) => void;
}

export function VoiceFeedback({ currentOutput, currentInput, currentState, setOutput }: VoiceFeedbackProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const currentOutputRef = useRef(currentOutput);
  
  // Update ref when prop changes
  React.useEffect(() => {
    currentOutputRef.current = currentOutput;
  }, [currentOutput]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscript('');
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudio = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        try {
          const base64data = reader.result as string;
          const base64Audio = base64data.split(',')[1];
          
          const text = await transcribeAudio(base64Audio, blob.type || 'audio/webm');
          if (text) {
            setTranscript(text);
            await handleFollowUp(text);
          } else {
            console.error('Transcription returned undefined');
            alert('Failed to transcribe audio.');
            setIsProcessing(false);
          }
        } catch (error) {
          console.error('Error in transcription or follow-up:', error);
          alert('Failed to process audio feedback.');
          setIsProcessing(false);
        }
      };
    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Failed to process audio feedback.');
      setIsProcessing(false);
    }
  };

  const handleFollowUp = async (userFeedback: string) => {
    try {
      const prompt = `
<system_identity>
You are the N3 Inquiry Engine. The user has just provided verbal feedback or asked a clarifying question regarding your previous analysis.
Your task is to respond directly to their feedback, incorporating it into the analysis, answering their questions, or adjusting your findings as necessary.
Maintain your analytical, rigorous tone.
</system_identity>

<previous_analysis>
${currentOutputRef.current}
</previous_analysis>

<user_feedback>
${userFeedback}
</user_feedback>

<instructions>
1. Acknowledge the user's feedback or question.
2. Provide a clear, rigorous response.
3. If the feedback alters the previous findings, explicitly state the update.
</instructions>
`;
      const response = await generateComplexTask(prompt);
      
      const newOutput = `${currentOutputRef.current}\n\n---\n\n### 🎙️ User Voice Feedback\n> ${userFeedback}\n\n### 🤖 N3 Follow-up Response\n${response}`;
      setOutput(newOutput);
    } catch (error) {
      console.error('Error generating follow-up:', error);
      alert('Failed to generate follow-up response.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!currentOutput) return null;

  return (
    <div className="mb-6 p-4 bg-slate-800/50 border border-slate-700 rounded-xl flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Mic size={16} className="text-blue-400" />
            Voice Feedback Loop
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Provide verbal feedback or ask clarifying questions about the analysis.
          </p>
        </div>
        
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
            isRecording 
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 hover:bg-rose-500/30 animate-pulse' 
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isProcessing ? (
            <><Loader2 size={16} className="animate-spin" /> Processing...</>
          ) : isRecording ? (
            <><Square size={16} /> Stop Recording</>
          ) : (
            <><Mic size={16} /> Start Speaking</>
          )}
        </button>
      </div>

      {transcript && !isProcessing && (
        <div className="p-3 bg-slate-900/50 border border-slate-700/50 rounded-lg">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Last Transcript:</p>
          <p className="text-sm text-slate-300 italic">&quot;{transcript}&quot;</p>
        </div>
      )}
    </div>
  );
}
