'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Loader2, Volume2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VoiceFeedbackProps {
  onFeedback: (text: string) => void;
}

export function VoiceFeedback({ onFeedback }: VoiceFeedbackProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      setTranscript(prev => prev + finalTranscript);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleFinish = () => {
    if (isListening) recognitionRef.current?.stop();
    if (!transcript.trim()) return;
    
    setIsProcessing(true);
    // Simulate brief processing
    setTimeout(() => {
      onFeedback(transcript);
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center space-y-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleListening}
          className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all ${
            isListening 
              ? 'bg-rose-600 text-white shadow-rose-900/40' 
              : 'bg-blue-600 text-white shadow-blue-900/40'
          }`}
        >
          {isListening ? <Square size={32} /> : <Mic size={32} />}
        </motion.button>
        
        <div className="text-center">
          <p className="text-sm font-bold text-slate-200 uppercase tracking-widest">
            {isListening ? 'Neural Link Established' : 'Voice Resolution Required'}
          </p>
          <p className="text-[10px] text-slate-500 uppercase tracking-tighter mt-1">
            {isListening ? 'STRESSING COGNITIVE PAYLOAD...' : 'Click to begin dialectic resolution'}
          </p>
        </div>
      </div>

      <div className="min-h-[120px] bg-[#0a0d12]/50 border border-[#1f2937] rounded-xl p-4 flex flex-col justify-between">
        <div className="text-slate-300 font-mono text-sm leading-relaxed">
          {transcript || (
            <span className="text-slate-600 italic">Waiting for acoustic input...</span>
          )}
        </div>
        
        <AnimatePresence>
          {transcript && !isListening && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="mt-4 flex justify-end"
            >
              <button 
                onClick={handleFinish}
                disabled={isProcessing}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase transition-all shadow-lg shadow-emerald-900/20"
              >
                {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                Resolve Inquiry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-6 opacity-30">
         <div className="flex items-center gap-2">
           <Volume2 size={12} className="text-slate-500" />
           <span className="text-[8px] font-bold text-slate-500 uppercase">Input Level: Optimal</span>
         </div>
         <div className="flex items-center gap-2">
           <Volume2 size={12} className="text-slate-500" />
           <span className="text-[8px] font-bold text-slate-500 uppercase">SNR: High</span>
         </div>
      </div>
    </div>
  );
}
