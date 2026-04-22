'use client';

import React from 'react';
import { Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function SimulatorNode() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-mono">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4 text-emerald-400">
          <Zap />
          <h1 className="text-xl font-bold uppercase tracking-widest leading-none">N2_SIMULATOR_CORE</h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-slate-800/50 rounded-xl border border-slate-700">
             <h2 className="text-sm font-bold text-emerald-400 mb-4 tracking-tight">Active Modeling</h2>
             <div className="space-y-2">
                <div className="flex justify-between text-xs"><span>Hydration Depth</span><span className="text-emerald-400">4 / 6</span></div>
                <div className="flex justify-between text-xs"><span>Recursion Safety</span><span className="text-emerald-400">ENABLED</span></div>
                <div className="flex justify-between text-xs"><span>Latency Variance</span><span className="text-emerald-400">&lt; 1ms</span></div>
             </div>
          </div>
          
          <div className="p-6 bg-slate-800/50 rounded-xl border border-slate-700 text-xs text-slate-300">
            <ReactMarkdown>
{`### Modeling Log
- [T-60s] Ingestion complete.
- [T-45s] Partitioning state space.
- [T-30s] Simulating N3 transitions.
- [T-15s] Validating monitor bridge.`}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
