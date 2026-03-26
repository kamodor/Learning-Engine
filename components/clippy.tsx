'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, Lightbulb, HelpCircle } from 'lucide-react';

const TIPS = [
  "It looks like you're building a knowledge pipeline! Need help with the Ardesos Gate?",
  "Remember to audit your nodes to prevent Semantic Hollowing.",
  "Did you know? SLI-Si standards prioritize zero-friction operational logic.",
  "Try using the Delta Audit in the QA node to compare original vs. output.",
  "You can select multiple models in the Node Builder to compare their outputs!",
  "Don't forget to export your session data before clearing the pipeline."
];

export function Clippy() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentTip, setCurrentTip] = useState('');
  const [isDismissed, setIsDismissed] = useState(false);

  const showRandomTip = () => {
    const randomTip = TIPS[Math.floor(Math.random() * TIPS.length)];
    setCurrentTip(randomTip);
    setIsVisible(true);
    
    // Auto-hide after 10 seconds
    setTimeout(() => {
      setIsVisible(false);
    }, 10000);
  };

  useEffect(() => {
    if (isDismissed) return;

    // Show Clippy after a short delay
    const initialTimer = setTimeout(() => {
      showRandomTip();
    }, 5000);

    // Show a new tip every 45 seconds
    const intervalTimer = setInterval(() => {
      showRandomTip();
    }, 45000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalTimer);
    };
  }, [isDismissed]);

  if (isDismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-end gap-4 pointer-events-none">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-[#1e293b] border border-blue-500/30 rounded-2xl p-4 shadow-2xl shadow-blue-900/20 max-w-[250px] pointer-events-auto relative"
          >
            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-2 right-2 text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
            <div className="flex items-start gap-3">
              <Lightbulb className="text-yellow-400 shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                {currentTip}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          if (isVisible) {
            setIsDismissed(true);
          } else {
            showRandomTip();
          }
        }}
        className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-900/50 cursor-pointer pointer-events-auto border-4 border-[#0a0d12] relative group"
      >
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[#0a0d12] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" onClick={(e) => { e.stopPropagation(); setIsDismissed(true); }}>
          <X size={10} className="text-white" />
        </div>
        <div className="relative">
          {/* A simple paperclip-like or robot-like icon */}
          <HelpCircle size={32} className="text-white" />
          <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full animate-pulse" />
        </div>
      </motion.div>
    </div>
  );
}
