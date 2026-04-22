'use client';

import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Zap } from 'lucide-react';
import { usePipeline } from './pipeline-provider';

export function SomaticGovernor() {
  const { updateFatigueLevel } = usePipeline();
  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [checks, setChecks] = useState({
    postural: false,
    ocular: false,
    cognitive: false,
  });
  const [isHalted, setIsHalted] = useState(false);

  useEffect(() => {
    if (sessionStart && !isHalted) {
      const interval = setInterval(() => {
        setElapsed(Math.floor((Date.now() - sessionStart) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionStart, isHalted]);

  useEffect(() => {
    if (elapsed >= 900 && sessionStart && !isHalted) {
      updateFatigueLevel('MEDIUM');
    }
  }, [elapsed, sessionStart, isHalted, updateFatigueLevel]);

  useEffect(() => {
    if (elapsed >= 1800 && sessionStart && !isHalted) {
      updateFatigueLevel('HIGH');
    }
  }, [elapsed, sessionStart, isHalted, updateFatigueLevel]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleCheck = (key: keyof typeof checks) => {
    setChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const startSession = () => {
    setSessionStart(Date.now());
    setIsHalted(false);
    setChecks({ postural: false, ocular: false, cognitive: false });
    updateFatigueLevel('LOW');
  };

  const haltSession = () => {
    setIsHalted(true);
    setSessionStart(null);
    updateFatigueLevel('LOW');
  };

  const isThresholdReached = checks.postural || checks.ocular || checks.cognitive;

  return (
    <div className="bg-[#0a0d12] border border-[#1f2937] rounded-lg p-4 font-mono">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 group/tooltip relative">
          <Zap size={14} className={sessionStart ? 'text-emerald-400 animate-pulse' : 'text-slate-600'} />
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 cursor-help">
            Somatic Governor
          </span>
          <div className="absolute right-0 top-6 w-48 p-2 bg-slate-800 text-slate-200 text-[10px] rounded border border-slate-700 opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-50">
            Dynamically limits token throughput and prevents cognitive fatigue by monitoring systemic friction.
          </div>
        </div>
        {sessionStart && (
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Clock size={10} />
            {formatTime(elapsed)}
          </div>
        )}
      </div>

      {!sessionStart && !isHalted ? (
        <button
          onClick={startSession}
          className="w-full py-2 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-emerald-400 text-[10px] font-bold uppercase tracking-widest rounded transition-all"
        >
          Begin Stable Session
        </button>
      ) : isHalted ? (
        <div className="space-y-3">
          <div className="p-2 bg-rose-950/20 border border-rose-500/30 rounded text-center">
            <p className="text-[10px] font-bold text-rose-400 uppercase">Session Halted</p>
            <p className="text-[9px] text-rose-500/70 mt-1 uppercase">Somatic Threshold Reached</p>
          </div>
          <button
            onClick={startSession}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded transition-all"
          >
            Reset Baseline
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            {[
              { id: 'postural', label: 'Postural Tension' },
              { id: 'ocular', label: 'Ocular Strain' },
              { id: 'cognitive', label: 'Cognitive Fragmentation' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id as keyof typeof checks)}
                className={`w-full flex items-center justify-between p-2 rounded border transition-all ${
                  checks[item.id as keyof typeof checks]
                    ? 'bg-rose-500/10 border-rose-500/50 text-rose-400'
                    : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:border-slate-700'
                }`}
              >
                <span className="text-[9px] uppercase font-bold tracking-tight">{item.label}</span>
                {checks[item.id as keyof typeof checks] ? (
                  <AlertTriangle size={10} className="animate-bounce" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                )}
              </button>
            ))}
          </div>

          {isThresholdReached ? (
            <button
              onClick={haltSession}
              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold uppercase tracking-widest rounded shadow-lg shadow-rose-900/20 transition-all"
            >
              Halt Session (Kairos)
            </button>
          ) : (
            <div className="text-center py-1">
              <span className="text-[8px] text-slate-600 uppercase font-bold tracking-tighter">
                Monitoring Somatic Baseline...
              </span>
            </div>
          )}
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-[#1f2937]">
        <p className="text-[8px] text-slate-600 leading-tight uppercase font-medium">
          GE5: One genuine synergetic snap outweighs thirty low-friction completions.
        </p>
      </div>
    </div>
  );
}
