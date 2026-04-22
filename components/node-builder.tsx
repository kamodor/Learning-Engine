'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';

const PROTOCOLS = [
  {
    id: 'P1',
    name: 'Recursive Deep Scan',
    purpose: 'Identifies nested loops and unbounded recursions within payload structures.',
    impact: 'Prevents stack overflows and processing stalls downstream.'
  },
  {
    id: 'P2',
    name: 'Schema Harmonization',
    purpose: 'Normalizes inbound data structures against the N1 schema requirements.',
    impact: 'Reduces parsing errors in QA Auditor by 94%.'
  },
  {
    id: 'P3',
    name: 'Heuristic Complexity Mapping',
    purpose: 'Calculates the spatial and temporal complexity scores of the incoming job.',
    impact: 'Determines routing priority and dynamic resource allocation.'
  }
];

export function NodeBuilder() {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
      <h2 className="text-sm font-bold text-blue-400 mb-4 tracking-tight uppercase">Active Triage Protocols</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PROTOCOLS.map((protocol) => (
          <div 
            key={protocol.id} 
            className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 relative flex justify-between items-start group transition-colors hover:border-slate-500"
            onMouseEnter={() => setActiveTooltip(protocol.id)}
            onMouseLeave={() => setActiveTooltip(null)}
          >
            <div>
              <div className="text-xs text-slate-500 mb-1">{protocol.id}</div>
              <div className="font-semibold text-sm text-slate-200">{protocol.name}</div>
            </div>
            <Info className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />

            {/* Tooltip */}
            {activeTooltip === protocol.id && (
              <div
                className="absolute bottom-full left-0 mb-3 w-64 bg-slate-800 border border-slate-600 shadow-xl rounded-lg p-3 z-10 animate-in fade-in zoom-in slide-in-from-bottom-2 duration-200"
              >
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-300 block mb-0.5">Purpose</span>
                    <span className="text-slate-400 leading-snug">{protocol.purpose}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-300 block mb-0.5">Impact</span>
                    <span className="text-slate-400 leading-snug">{protocol.impact}</span>
                  </div>
                </div>
                {/* Tooltip arrow */}
                <div className="absolute top-full left-6 -mt-px border-8 border-transparent border-t-slate-600"></div>
                <div className="absolute top-full left-6 border-8 border-transparent border-t-slate-800" style={{ marginTop: '-2px' }}></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
