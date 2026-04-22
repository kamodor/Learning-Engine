'use client';

import React, { useState } from 'react';
import { Info, X, ExternalLink, Settings2, Zap, Shield, Activity, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PROTOCOLS = [
  {
    id: 'P1',
    name: 'Recursive Deep Scan',
    icon: <Activity className="w-4 h-4" />,
    purpose: 'Identifies nested loops and unbounded recursions within payload structures.',
    impact: 'Prevents stack overflows and processing stalls downstream.',
    latency: '45ms',
    throughput: '1.2 GB/s'
  },
  {
    id: 'P2',
    name: 'Schema Harmonization',
    icon: <Database className="w-4 h-4" />,
    purpose: 'Normalizes inbound data structures against the N1 schema requirements.',
    impact: 'Reduces parsing errors in QA Auditor by 94%.',
    latency: '12ms',
    throughput: '8.4 GB/s'
  },
  {
    id: 'P3',
    name: 'Heuristic Complexity Mapping',
    icon: <Shield className="w-4 h-4" />,
    purpose: 'Calculates the spatial and temporal complexity scores of the incoming job.',
    impact: 'Determines routing priority and dynamic resource allocation.',
    latency: '230ms',
    throughput: '0.4 GB/s'
  }
];

interface NodeBuilderProps {
  nodeId?: string;
  title?: string;
  description?: string;
  generatePrompt?: (input: string) => string;
  useComplexModel?: boolean;
  children?: React.ReactNode;
}

export function NodeBuilder({ 
  nodeId, 
  title, 
  description, 
  generatePrompt, 
  useComplexModel, 
  children 
}: NodeBuilderProps) {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<typeof PROTOCOLS[0] | null>(null);

  // If used as a wrapper (like in Assessment page)
  if (nodeId) {
    return (
      <div className="bg-[#111620] border border-[#1f2937] p-8 rounded-3xl space-y-8 animate-in fade-in zoom-in duration-500">
        <header>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">{nodeId} Status: Nominal</span>
            {useComplexModel && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-500/10 border border-amber-500/20 rounded-md">
                <Zap size={10} className="text-amber-500 fill-amber-500/20" />
                <span className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Complex Logic Enabled</span>
              </div>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-100 tracking-tight">{title}</h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">{description}</p>
        </header>

        <div className="min-h-[100px]">
          {children}
        </div>

        {generatePrompt && (
           <div className="pt-6 border-t border-[#1f2937]">
             <button className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-2">
               <Activity size={18} />
               Generate Neural Prompt
             </button>
             <p className="text-[10px] text-center text-slate-600 mt-4 uppercase tracking-[0.1em]">
               Apodictic Verification Active | Syncing with N1-N6 Nodes
             </p>
           </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
      <h2 className="text-sm font-bold text-blue-400 mb-4 tracking-tight uppercase">Active Triage Protocols</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PROTOCOLS.map((protocol) => (
          <div 
            key={protocol.id} 
            className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 relative flex justify-between items-start group transition-all hover:border-slate-500 cursor-pointer active:scale-95"
            onMouseEnter={() => setActiveTooltip(protocol.id)}
            onMouseLeave={() => setActiveTooltip(null)}
            onClick={() => setSelectedProtocol(protocol)}
          >
            <div>
              <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5 font-mono">
                {protocol.icon}
                {protocol.id}
              </div>
              <div className="font-semibold text-sm text-slate-200 group-hover:text-blue-400 transition-colors">{protocol.name}</div>
            </div>
            <div className="p-1 bg-slate-800 rounded-md text-slate-500 group-hover:text-blue-400 group-hover:bg-blue-500/10 transition-colors">
              <Info className="w-3.5 h-3.5" />
            </div>

            {/* Tooltip */}
            <AnimatePresence>
              {activeTooltip === protocol.id && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full left-0 mb-3 w-64 bg-slate-800 border border-slate-600 shadow-2xl rounded-lg p-3 z-50 pointer-events-none"
                >
                  <div className="space-y-2 text-[10px]">
                    <div>
                      <span className="font-bold text-slate-300 block mb-0.5 uppercase tracking-wider">Purpose</span>
                      <span className="text-slate-400 leading-snug">{protocol.purpose}</span>
                    </div>
                  </div>
                  {/* Tooltip arrow */}
                  <div className="absolute top-full left-6 -mt-px border-8 border-transparent border-t-slate-600"></div>
                  <div className="absolute top-full left-6 border-8 border-transparent border-t-slate-800" style={{ marginTop: '-2px' }}></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Detailed Config Modal */}
      <AnimatePresence>
        {selectedProtocol && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProtocol(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden"
            >
               {/* Modal Header */}
               <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                     {selectedProtocol.icon}
                   </div>
                   <div>
                     <h3 className="font-bold text-slate-100">{selectedProtocol.name}</h3>
                     <p className="text-xs text-slate-500 font-mono italic">{selectedProtocol.id} NODE CONFIGURATION</p>
                   </div>
                 </div>
                 <button 
                  onClick={() => setSelectedProtocol(null)}
                  className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-all"
                 >
                   <X size={20} />
                 </button>
               </div>

               {/* Modal Body */}
               <div className="p-6 space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-800/40 border border-slate-800 rounded-2xl">
                      <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Latency</div>
                      <div className="text-lg font-mono font-bold text-emerald-400">{selectedProtocol.latency}</div>
                    </div>
                    <div className="p-4 bg-slate-800/40 border border-slate-800 rounded-2xl">
                      <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Throughput</div>
                      <div className="text-lg font-mono font-bold text-blue-400">{selectedProtocol.throughput}</div>
                    </div>
                 </div>

                 <div className="space-y-4">
                   <div>
                     <div className="text-[10px] font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                       <Settings2 size={12} />
                       Operational Logic
                     </div>
                     <p className="text-sm text-slate-400 leading-relaxed bg-slate-800/20 p-4 rounded-xl border border-slate-800/50">
                       {selectedProtocol.purpose}
                     </p>
                   </div>
                   
                   <div>
                     <div className="text-[10px] font-bold text-slate-500 uppercase mb-2 flex items-center gap-2">
                       <Zap size={12} />
                       System Impact
                     </div>
                     <p className="text-sm text-slate-400 leading-relaxed bg-slate-800/20 p-4 rounded-xl border border-slate-800/50">
                       {selectedProtocol.impact}
                     </p>
                   </div>
                 </div>

                 <div className="grid grid-cols-1 gap-2 pt-4">
                    <button className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl transition-all group">
                       <div className="flex items-center gap-3">
                         <ExternalLink size={16} className="text-slate-500 group-hover:text-blue-400" />
                         <span className="text-sm font-medium">View N1 Integration Logs</span>
                       </div>
                       <ChevronRight size={16} className="text-slate-600" />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl transition-all group">
                       <div className="flex items-center gap-3">
                         <Database size={16} className="text-slate-500 group-hover:text-blue-400" />
                         <span className="text-sm font-medium">Configure Schema Overrides</span>
                       </div>
                       <ChevronRight size={16} className="text-slate-600" />
                    </button>
                 </div>
               </div>

               {/* Modal Footer */}
               <div className="p-6 bg-slate-800/30 border-t border-slate-800">
                 <button 
                  onClick={() => setSelectedProtocol(null)}
                  className="w-full py-3 bg-slate-100 hover:bg-white text-slate-900 font-bold rounded-xl transition-all"
                 >
                   Deploy Configuration
                 </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChevronRight({ size, className }: { size?: number, className?: string }) {
  return (
    <svg 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
